// Section-view geometry, in millimetres. X = horizontal offset across the
// trench, Y = depth below ground (positive down). Shared by the on-screen
// diagram, the results table (clash checks) and the PDF export so all three
// agree.

import {
  tpzRadiusMm, srzRadiusMm, stripFraction, requiredFootingGapMm,
  TRENCH_SIDE_MM, TRENCH_BEDDING_MM, DEFAULT_FOOTING_ANGLE,
} from './featureRules';

const toMm = (value, unit) => (unit === 'm' ? value * 1000 : value);
export const num = (s) => {
  const v = parseFloat(s);
  return Number.isFinite(v) ? v : null;
};

// Place one asset. Returns null until it has enough numbers to be drawn.
// `clearanceFor(asset)` gives the governing { h, v, tbn } for an existing
// utility against the proposed service.
function place(a, clearanceFor) {
  const xRaw = num(a.x);
  const x = xRaw == null ? null : toMm(xRaw, a.unit);

  if (a.key === 'tree') {
    if (x == null) return null;
    const tpz = tpzRadiusMm(a.dbh);
    const srz = srzRadiusMm(a.drb);
    const trunkR = Math.max((num(a.dbh) ?? 300) / 2, 50);
    return { ...a, kind: 'tree', cx: x, cy: 0, r: trunkR, tpz, srz };
  }

  if (a.key === 'foundation') {
    const depth = num(a.depth);
    const width = num(a.width);
    if (x == null || depth == null || width == null) return null;
    const angle = num(a.angle) ?? DEFAULT_FOOTING_ANGLE;
    return { ...a, kind: 'foundation', cx: x, cy: depth, width, depth, angle, r: width / 2 };
  }

  const isCross = a.orientation === 'perpendicular' || a.orientation === 'skew';
  const yRaw = num(a.y);
  const diaRaw = num(a.dia);
  if (yRaw === null || diaRaw === null) return null;
  const extent = isCross ? (a.extent || 'across') : null;
  const needsX = !isCross || extent === 'left' || extent === 'right';
  if (needsX && x === null) return null;
  const cx = needsX ? x : null;
  const cy = toMm(yRaw, a.unit);
  const r = toMm(diaRaw, a.unit) / 2;

  let zone = null;
  // A connection joins the existing drain, so no no-go zone is drawn round it.
  if (a.role === 'existing' && a.orientation !== 'connection') {
    const c = clearanceFor(a);
    const h = typeof c.h === 'number' ? c.h : null;
    const v = typeof c.v === 'number' ? c.v : null;
    zone = h !== null || v !== null
      ? { halfW: r + (h ?? v ?? 0), halfH: r + (v ?? h ?? 0), h, v, tbn: !!c.tbn }
      : { halfW: null, halfH: null, tbn: !!c.tbn };
  }
  return { ...a, kind: isCross ? 'crossing' : 'parallel', isCross, extent, cx, cy, r, zone };
}

// Clash checks between the placed proposed service and every placed existing
// asset or feature. Severity is a risk level.
function checkConflicts(placed) {
  const p = placed.find((a) => a.role === 'proposed' && a.kind === 'parallel');
  if (!p) return [];
  const out = [];
  const trenchHalf = p.r + TRENCH_SIDE_MM;
  const trenchBottom = p.cy + p.r + TRENCH_BEDDING_MM;

  for (const e of placed) {
    if (e === p || e.role === 'proposed') continue;

    if (e.kind === 'parallel' && e.zone?.halfW != null) {
      const inside = Math.abs(p.cx - e.cx) - p.r < e.zone.halfW
        && Math.abs(p.cy - e.cy) - p.r < e.zone.halfH;
      if (inside) {
        out.push({ id: e.id, severity: 'high', message: `Proposed service is inside the no-go zone of ${e.label}.` });
      }
    } else if (e.kind === 'crossing' && e.zone?.halfH != null) {
      const hClear = e.zone.halfW != null ? e.zone.halfW - e.r : 0;
      const xOverlap = e.extent === 'left' ? p.cx - p.r < e.cx + hClear
        : e.extent === 'right' ? p.cx + p.r > e.cx - hClear
          : true;
      if (xOverlap && Math.abs(p.cy - e.cy) - p.r < e.zone.halfH) {
        out.push({ id: e.id, severity: 'high', message: `Proposed service is inside the vertical no-go band of crossing ${e.label}.` });
      }
    } else if (e.kind === 'tree' && e.tpz) {
      const a = p.cx - trenchHalf - e.cx;
      const b = p.cx + trenchHalf - e.cx;
      const frac = stripFraction(a, b, e.tpz);
      const inSrz = e.srz != null && a < e.srz && b > -e.srz;
      // Round up so a value just over the 10% threshold never reads as 10.0%.
      const pct = `${(Math.ceil(frac * 1000) / 10).toFixed(1)}%`;
      if (inSrz) {
        out.push({ id: e.id, severity: 'critical', message: `Trench enters the structural root zone of the tree (${pct} of TPZ). Reroute or bore beneath — arborist required.` });
      } else if (frac > 0.1) {
        out.push({ id: e.id, severity: 'high', message: `Major TPZ encroachment: ${pct} of the tree protection zone (>10%). Arborist must confirm the tree stays viable.` });
      } else if (frac > 0) {
        out.push({ id: e.id, severity: 'medium', message: `Minor TPZ encroachment: ${pct} of the tree protection zone (≤10%, outside SRZ). Compensate the lost area and confirm with the arborist.` });
      }
    } else if (e.kind === 'foundation') {
      const gap = Math.abs(p.cx - e.cx) - e.width / 2 - trenchHalf;
      const need = requiredFootingGapMm(trenchBottom, e.depth, e.angle);
      if (gap < 0 && trenchBottom > e.depth - 300) {
        out.push({ id: e.id, severity: 'critical', message: 'Trench runs under or through the footing.' });
      } else if (gap < 0) {
        out.push({ id: e.id, severity: 'medium', message: 'Trench sits directly above the footing — confirm the cover over the footing with the structural engineer.' });
      } else if (gap < need) {
        out.push({ id: e.id, severity: 'high', message: `Trench bottom is inside the footing's ${e.angle}° zone of influence: ${Math.round(Math.max(gap, 0))} mm clear, ${Math.round(need)} mm needed. Shoring/underpinning or a structural assessment is required.` });
      }
    }
  }
  return out;
}

export function buildSectionModel(assets, clearanceFor) {
  const placed = (assets ?? []).map((a) => place(a, clearanceFor)).filter(Boolean);
  if (placed.length === 0) return { placed: [], bounds: null, conflicts: [] };

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const growX = (lo, hi) => { minX = Math.min(minX, lo); maxX = Math.max(maxX, hi); };
  const growY = (lo, hi) => { minY = Math.min(minY, lo); maxY = Math.max(maxY, hi); };

  for (const p of placed) {
    if (p.kind === 'tree') {
      const R = p.tpz ?? p.srz ?? 1000;
      growX(p.cx - R, p.cx + R);
      growY(-p.r * 4, 600);
    } else if (p.kind === 'foundation') {
      growX(p.cx - p.width / 2 - 300, p.cx + p.width / 2 + 300);
      growY(0, p.depth + 600);
    } else {
      const hh = p.zone?.halfH ?? p.r;
      growY(p.cy - hh, p.cy + hh);
      if (!p.isCross) {
        const hw = p.zone?.halfW ?? p.r;
        growX(p.cx - hw, p.cx + hw);
      } else if (p.cx !== null) {
        const hClear = p.zone?.halfW != null ? p.zone.halfW - p.r : 0;
        growX(p.cx - hClear, p.cx + hClear);
      }
    }
  }
  if (!Number.isFinite(minX)) { minX = 0; maxX = 0; }
  // Anchor the horizontal axis to the X = 0 datum.
  minX = Math.min(minX, 0);
  maxX = Math.max(maxX, 0);
  const spanX = Math.max(maxX - minX, 1);
  const spanY = Math.max(maxY - minY, 1);
  const margin = Math.max(spanX, spanY) * 0.18 + 100;
  let bMinY = minY - margin;
  let bMaxY = maxY + margin;
  // Ground is Y = 0: always keep it in view with a band of sky above it.
  const sky = Math.max(spanY * 0.12, 150);
  if (bMinY > -sky) bMinY = -sky;
  if (bMaxY < 0) bMaxY = sky;
  return {
    placed,
    bounds: { minX: minX - margin, maxX: maxX + margin, minY: bMinY, maxY: bMaxY },
    conflicts: checkConflicts(placed),
  };
}
