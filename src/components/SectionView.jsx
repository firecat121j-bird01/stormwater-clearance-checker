// Section View — a scaled 2D cross-section (X = horizontal offset, Y = depth).
//
// The assets available to place are exactly those in the highlight: the proposed
// service plus each existing nearby service. For each asset the user enters an
// X/Y coordinate and a diameter (unit switchable mm/m). The plane then renders
// every asset to scale as a circle, with a red rectangular "no-go zone" around
// each EXISTING asset sized from its clearance to the proposed service:
//
//   half-width  = diameter/2 + horizontal clearance
//   half-height = diameter/2 + vertical   clearance
//
// so a 200 mm pipe with a 500 mm clearance yields a zone 600 mm from the pipe
// centre horizontally. The proposed service must be placed outside every zone.
// The viewport auto-fits all assets and zones with a moderat margin so the user
// can see where the proposed service could legally sit.

import { useMemo, useState } from 'react';
import { labelForKey, lookupClearance, nominalDepthFor } from '../utils/clearanceEngine';

const toMm = (value, unit) => (unit === 'm' ? value * 1000 : value);

// A numeric field is blank-friendly: we keep the raw string and parse on use.
const num = (s) => {
  const v = parseFloat(s);
  return Number.isFinite(v) ? v : null;
};

function AssetInputs({ asset, onChange }) {
  const nominal = nominalDepthFor(asset.key);
  const isCross = asset.orientation === 'perpendicular';
  return (
    <div className="sv-asset-row">
      <div className="sv-asset-row__name">
        <span className={`sv-swatch sv-swatch--${asset.role}`} />
        {asset.label}
        <span className="sv-role">
          {asset.role === 'proposed' ? 'Proposed' : isCross ? 'Crossing' : 'Existing'}
        </span>
      </div>
      <div className={`sv-fields ${isCross ? 'sv-fields--cross' : ''}`}>
        {/* A crossing service runs horizontally. It either spans the whole
            section, or extends left/right from a nominated X position. */}
        {isCross && (
          <label>
            <span>Extent</span>
            <select value={asset.extent || 'across'}
              onChange={(e) => onChange({ ...asset, extent: e.target.value })}>
              <option value="across">Extend across</option>
              <option value="left">Extend left</option>
              <option value="right">Extend right</option>
            </select>
          </label>
        )}
        {(!isCross || asset.extent === 'left' || asset.extent === 'right') && (
          <label>
            <span>{isCross ? 'X (from)' : 'X'}</span>
            <input type="number" inputMode="decimal" value={asset.x} placeholder="0"
              onChange={(e) => onChange({ ...asset, x: e.target.value })} />
          </label>
        )}
        <label>
          <span>Y (depth)</span>
          <input type="number" inputMode="decimal" value={asset.y}
            placeholder={nominal ? String(nominal.nominalMm) : '0'}
            onChange={(e) => onChange({ ...asset, y: e.target.value })} />
        </label>
        <label>
          <span>Diameter</span>
          <input type="number" inputMode="decimal" value={asset.dia} placeholder="0"
            onChange={(e) => onChange({ ...asset, dia: e.target.value })} />
        </label>
        <label>
          <span>Unit</span>
          <select value={asset.unit} onChange={(e) => onChange({ ...asset, unit: e.target.value })}>
            <option value="mm">mm</option>
            <option value="m">m</option>
          </select>
        </label>
      </div>
      {isCross && (
        <p className="sv-nominal">
          {asset.extent === 'left'
            ? 'Runs horizontally, extending to the LEFT from the X value above.'
            : asset.extent === 'right'
            ? 'Runs horizontally, extending to the RIGHT from the X value above.'
            : 'Runs horizontally across the full width of the section.'}
        </p>
      )}
      {nominal && (
        <p className="sv-nominal">
          Nominal depth of cover prefilled: {nominal.nominalMm} mm (range {nominal.rangeText} mm).
          Adjust to the surveyed depth if known.
        </p>
      )}
    </div>
  );
}

// Build the initial placeable-asset list for a highlight. Existing services
// prefill Y from the nominal depth of cover. Exported so the page can seed and
// retain a placement set per section, independent of what is on screen.
export function seedAssets(proposedKey, existing) {
  const list = [];
  if (proposedKey) {
    const pNominal = nominalDepthFor(proposedKey);
    list.push({
      id: 'proposed', role: 'proposed', key: proposedKey,
      label: labelForKey(proposedKey), orientation: 'parallel',
      x: '', y: pNominal ? String(pNominal.nominalMm) : '', dia: '', unit: 'mm',
    });
  }
  (existing ?? []).forEach((e, i) => {
    const k = e.existing_key;
    const nominal = nominalDepthFor(k);
    list.push({
      id: `existing-${i}`, role: 'existing', key: k,
      label: labelForKey(k),
      orientation: e.orientation || 'parallel',
      extent: 'across',
      x: '',
      y: nominal ? String(nominal.nominalMm) : '',
      dia: '',
      unit: 'mm',
    });
  });
  return list;
}

// Inputs + the visible diagram. Placement state is owned by the page so it
// survives tab/section switches and can be rendered for every section at export.
export default function SectionView({ proposedKey, existing, assets, onAssetsChange }) {
  const list = assets ?? [];
  const updateAsset = (next) =>
    onAssetsChange(list.map((a) => (a.id === next.id ? next : a)));

  return (
    <div className="tab-panel section-view">
      <p className="callout">
        Place each asset by its centre coordinate and diameter. A red no-go zone is
        drawn around every existing asset from its clearance to the proposed service
        (zone edge = radius + clearance). Keep the proposed service outside every zone.
      </p>

      <div className="sv-inputs">
        {list.map((a) => (
          <AssetInputs key={a.id} asset={a} onChange={updateAsset} />
        ))}
      </div>

      <SectionDiagram proposedKey={proposedKey} assets={list} svgId="section-view-svg" />
    </div>
  );
}

// Pure diagram: given placements, draw the scaled cross-section. Rendered both
// on screen and (hidden) once per section so the PDF can include them all.
export function SectionDiagram({ proposedKey, assets, svgId }) {
  const list = assets ?? [];

  // Compute everything in mm, then scale to the SVG.
  const model = useMemo(() => {
    const placed = list
      .map((a) => {
        const isCross = a.orientation === 'perpendicular';
        const y = num(a.y);
        const dia = num(a.dia);
        // Crossing assets need depth + diameter; left/right extents also need
        // the X position the pipe extends from.
        if (y === null || dia === null) return null;
        const extent = isCross ? (a.extent || 'across') : null;
        const needsX = !isCross || extent === 'left' || extent === 'right';
        const x = needsX ? num(a.x) : 0;
        if (needsX && x === null) return null;
        const cx = needsX ? toMm(x, a.unit) : null;
        const cy = toMm(y, a.unit);
        const r = toMm(dia, a.unit) / 2;
        let zone = null;
        if (a.role === 'existing' && proposedKey) {
          const c = lookupClearance(proposedKey, a.key);
          const h = typeof c.h === 'number' ? c.h : null;
          const v = typeof c.v === 'number' ? c.v : null;
          if (h !== null || v !== null) {
            zone = {
              halfW: r + (h ?? v ?? 0),
              halfH: r + (v ?? h ?? 0),
              h, v, tbn: c.h === 'TBN' || c.v === 'TBN',
            };
          } else {
            zone = { halfW: null, halfH: null, tbn: c.h === 'TBN' || c.v === 'TBN' };
          }
        }
        return { ...a, isCross, extent, cx, cy, r, zone };
      })
      .filter(Boolean);

    if (placed.length === 0) return { placed: [], bounds: null };

    // X bounds come from positioned assets. A crossing that extends left or
    // right has a terminating point, so its origin must be in view too; a
    // crossing that spans the whole section contributes nothing horizontally.
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of placed) {
      const hh = p.zone?.halfH ?? p.r;
      minY = Math.min(minY, p.cy - hh, p.cy - p.r);
      maxY = Math.max(maxY, p.cy + hh, p.cy + p.r);
      if (!p.isCross) {
        const hw = p.zone?.halfW ?? p.r;
        minX = Math.min(minX, p.cx - hw, p.cx - p.r);
        maxX = Math.max(maxX, p.cx + hw, p.cx + p.r);
      } else if (p.cx !== null) {
        // terminating end of a left/right crossing (plus its clearance)
        const hClear = p.zone?.halfW != null ? p.zone.halfW - p.r : 0;
        minX = Math.min(minX, p.cx - hClear);
        maxX = Math.max(maxX, p.cx + hClear);
      }
    }
    // If only crossing assets exist, give a nominal width around 0.
    if (!Number.isFinite(minX)) { minX = 0; maxX = 0; }
    // Anchor the horizontal axis to the X = 0 datum. Without a fixed reference
    // the viewport simply follows the assets, so a lone positioned asset would
    // always render dead-centre no matter what offset was entered.
    minX = Math.min(minX, 0);
    maxX = Math.max(maxX, 0);
    // Moderate margin so legal placement space is visible around the zones.
    const spanX = Math.max(maxX - minX, 1);
    const spanY = Math.max(maxY - minY, 1);
    const margin = Math.max(spanX, spanY) * 0.18 + 100;
    let bMinX = minX - margin;
    let bMaxX = maxX + margin;
    let bMinY = minY - margin;
    let bMaxY = maxY + margin;
    // Ground is Y = 0 (positive Y = below ground). Always keep the ground line
    // in view, with a little sky showing above it and some earth below.
    const sky = Math.max(spanY * 0.12, 150);
    if (bMinY > -sky) bMinY = -sky;   // ensure sky band above ground
    if (bMaxY < 0) bMaxY = sky;        // ensure ground is visible if all above
    return {
      placed,
      bounds: { minX: bMinX, maxX: bMaxX, minY: bMinY, maxY: bMaxY },
    };
  }, [list, proposedKey]);

  const anyPlaced = model.placed.length > 0;

  // SVG geometry: world mm -> pixels, Y increases downward (depth).
  const VIEW_W = 680;
  const VIEW_H = 420;
  const geom = useMemo(() => {
    if (!model.bounds) return null;
    const { minX, maxX, minY, maxY } = model.bounds;
    const worldW = maxX - minX;
    const worldH = maxY - minY;
    const pad = 44; // px for axes/labels
    const availW = VIEW_W - pad * 2;
    const availH = VIEW_H - pad * 2;
    const scale = Math.min(availW / worldW, availH / worldH);
    // Centre the scaled content in the available area (removes dead space when
    // the data aspect ratio doesn't match the viewport).
    const offX = pad + (availW - worldW * scale) / 2;
    const offY = pad + (availH - worldH * scale) / 2;
    const sx = (xmm) => offX + (xmm - minX) * scale;
    const sy = (ymm) => offY + (ymm - minY) * scale;
    return { sx, sy, scale, minX, maxX, minY, maxY, pad };
  }, [model.bounds]);

  // Nice round gridline step in mm for the given world span.
  const gridStep = (spanMm) => {
    const target = spanMm / 6;
    const pow = Math.pow(10, Math.floor(Math.log10(target)));
    const candidates = [1, 2, 2.5, 5, 10].map((m) => m * pow);
    return candidates.find((c) => c >= target) ?? candidates[candidates.length - 1];
  };

  const fmtMm = (mm) => (Math.abs(mm) >= 1000 ? `${(mm / 1000).toFixed(mm % 1000 ? 2 : 0)} m` : `${Math.round(mm)} mm`);

  return (
    <>
      {!anyPlaced && (
        <p className="sv-empty">
          Enter X, Y and diameter for at least one asset to draw the section.
        </p>
      )}

      {anyPlaced && geom && (
        <div className="sv-stage-wrap">
          <svg
            className="sv-stage"
            id={svgId}
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            role="img"
            aria-label="Scaled cross-section of assets and clearance zones"
          >
            {/* sky (above ground) and earth (below ground). Ground = Y 0. */}
            {(() => {
              const groundPx = geom.sy(0);
              const left = geom.sx(geom.minX);
              const right = geom.sx(geom.maxX);
              const top = geom.sy(geom.minY);
              const bottom = geom.sy(geom.maxY);
              const w = right - left;
              return (
                <g>
                  <rect className="sv-sky" x={left} y={top} width={w} height={Math.max(0, groundPx - top)} />
                  <rect className="sv-earth" x={left} y={groundPx} width={w} height={Math.max(0, bottom - groundPx)} />
                  <line className="sv-ground-line" x1={left} y1={groundPx} x2={right} y2={groundPx} />
                  <text className="sv-ground-label" x={right - 4} y={groundPx - 5} textAnchor="end">
                    0 m — ground level
                  </text>
                  {/* X = 0 datum: the reference every horizontal offset is measured from */}
                  <line className="sv-datum" x1={geom.sx(0)} y1={top} x2={geom.sx(0)} y2={bottom} />
                  <text className="sv-datum-label" x={geom.sx(0) + 3} y={top + 9} textAnchor="start">
                    X = 0
                  </text>
                </g>
              );
            })()}

            {/* gridlines + axis ticks */}
            {(() => {
              const stepX = gridStep(geom.maxX - geom.minX);
              const stepY = gridStep(geom.maxY - geom.minY);
              const lines = [];
              const startX = Math.ceil(geom.minX / stepX) * stepX;
              for (let x = startX; x <= geom.maxX; x += stepX) {
                lines.push(
                  <line key={`gx${x}`} className="sv-grid" x1={geom.sx(x)} y1={geom.sy(geom.minY)} x2={geom.sx(x)} y2={geom.sy(geom.maxY)} />,
                );
                lines.push(
                  <text key={`tx${x}`} className="sv-tick" x={geom.sx(x)} y={geom.sy(geom.maxY) + 14} textAnchor="middle">{fmtMm(x)}</text>,
                );
              }
              const startY = Math.ceil(geom.minY / stepY) * stepY;
              for (let y = startY; y <= geom.maxY; y += stepY) {
                lines.push(
                  <line key={`gy${y}`} className="sv-grid" x1={geom.sx(geom.minX)} y1={geom.sy(y)} x2={geom.sx(geom.maxX)} y2={geom.sy(y)} />,
                );
                lines.push(
                  <text key={`ty${y}`} className="sv-tick" x={geom.sx(geom.minX) - 6} y={geom.sy(y) + 3} textAnchor="end">{fmtMm(y)}</text>,
                );
              }
              return lines;
            })()}

            {/* axis labels */}
            <text className="sv-axis" x={VIEW_W / 2} y={VIEW_H - 4} textAnchor="middle">Horizontal offset (X)</text>
            <text className="sv-axis" x={12} y={VIEW_H / 2} textAnchor="middle" transform={`rotate(-90 12 ${VIEW_H / 2})`}>Depth (Y)</text>

            {(() => {
              const leftPx = geom.sx(geom.minX);
              const rightPx = geom.sx(geom.maxX);
              const fullW = rightPx - leftPx;
              // Ordering: crossing no-go bands, crossing pipes, then parallel
              // no-go zones and parallel circles on top (all assets visible).
              const crossing = model.placed.filter((p) => p.isCross);
              const parallel = model.placed.filter((p) => !p.isCross);
              return (
                <>
                  {/* crossing no-go bands (extent-aware; the zone runs past the
                      pipe end by the horizontal clearance) */}
                  {crossing.map((p) => {
                    if (!p.zone || p.zone.halfH == null) return null;
                    const hClear = p.zone.halfW != null ? (p.zone.halfW - p.r) * geom.scale : 0;
                    let zx = leftPx, zw = fullW;
                    if (p.extent === 'left' && p.cx !== null) {
                      const end = geom.sx(p.cx) + hClear;
                      zx = leftPx; zw = Math.max(0, end - leftPx);
                    } else if (p.extent === 'right' && p.cx !== null) {
                      const start = geom.sx(p.cx) - hClear;
                      zx = start; zw = Math.max(0, rightPx - start);
                    }
                    return (
                      <rect
                        key={`cz${p.id}`}
                        className="sv-zone sv-zone--band"
                        x={zx}
                        y={geom.sy(p.cy - p.zone.halfH)}
                        width={zw}
                        height={p.zone.halfH * 2 * geom.scale}
                      />
                    );
                  })}
                  {/* crossing pipe bands (the pipe itself, seen edge-on) */}
                  {crossing.map((p) => {
                    const rr = Math.max(p.r * geom.scale, 2);
                    const cyTop = geom.sy(p.cy) - rr;
                    let bx = leftPx, bw = fullW;
                    if (p.extent === 'left' && p.cx !== null) {
                      const end = geom.sx(p.cx);
                      bx = leftPx; bw = Math.max(0, end - leftPx);
                    } else if (p.extent === 'right' && p.cx !== null) {
                      const start = geom.sx(p.cx);
                      bx = start; bw = Math.max(0, rightPx - start);
                    }
                    const labelX = p.extent === 'right' ? bx + 6 : bx + 6;
                    return (
                      <g key={`cb${p.id}`}>
                        <rect
                          className={`sv-band sv-band--${p.role}`}
                          x={bx} y={cyTop} width={bw} height={rr * 2}
                        />
                        <line className="sv-band__center"
                          x1={bx} y1={geom.sy(p.cy)} x2={bx + bw} y2={geom.sy(p.cy)} />
                        {/* cap the terminating end so the pipe reads as ending there */}
                        {p.extent === 'left' && p.cx !== null && (
                          <line className="sv-band__cap"
                            x1={bx + bw} y1={cyTop} x2={bx + bw} y2={cyTop + rr * 2} />
                        )}
                        {p.extent === 'right' && p.cx !== null && (
                          <line className="sv-band__cap"
                            x1={bx} y1={cyTop} x2={bx} y2={cyTop + rr * 2} />
                        )}
                        <text className="sv-label" x={labelX} y={cyTop - 3} textAnchor="start">
                          ✛ {shortLabel(p.label)} (crossing)
                        </text>
                      </g>
                    );
                  })}

                  {/* parallel no-go zones */}
                  {parallel.map((p) =>
                    p.zone && p.zone.halfW != null ? (
                      <rect
                        key={`z${p.id}`}
                        className="sv-zone"
                        x={geom.sx(p.cx - p.zone.halfW)}
                        y={geom.sy(p.cy - p.zone.halfH)}
                        width={p.zone.halfW * 2 * geom.scale}
                        height={p.zone.halfH * 2 * geom.scale}
                      />
                    ) : null,
                  )}

                  {/* parallel asset circles (on top) */}
                  {parallel.map((p) => {
                    const rr = Math.max(p.r * geom.scale, 3);
                    const cx = geom.sx(p.cx);
                    const cy = geom.sy(p.cy);
                    return (
                      <g key={`a${p.id}`}>
                        <circle className={`sv-asset sv-asset--${p.role}`} cx={cx} cy={cy} r={rr} />
                        <text className="sv-label" x={cx} y={cy - rr - 4} textAnchor="middle">
                          {p.role === 'proposed' ? '◇ ' : ''}{shortLabel(p.label)}
                        </text>
                      </g>
                    );
                  })}
                </>
              );
            })()}
          </svg>

          <ul className="sv-legend">
            {model.placed.filter((p) => p.zone).map((p) => (
              <li key={`l${p.id}`}>
                <span className="sv-swatch sv-swatch--zone" />
                No-go around <strong>{shortLabel(p.label)}</strong>:{' '}
                {p.zone.halfW != null
                  ? <>±{fmtMm(p.zone.halfW)} horizontal, ±{fmtMm(p.zone.halfH)} vertical from centre</>
                  : <>clearance {p.zone.tbn ? 'to be negotiated (TBN)' : 'not published'} — zone not drawn</>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

// Trim long asset labels for on-plot text.
function shortLabel(label) {
  if (label.length <= 22) return label;
  return `${label.slice(0, 20)}…`;
}
