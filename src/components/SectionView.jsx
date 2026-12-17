// Section View — a scaled 2D cross-section (X = horizontal offset, Y = depth).
//
// The assets available to place are exactly those in the highlight: the proposed
// service plus each existing nearby service. For each asset the user enters an
// X/Y coordinate and a diameter (unit switchable mm/m). The plane then renders
// every asset to scale as a circle, with a red rectangular "no-go zone" around
// each EXISTING asset sized from its governing clearance to the proposed service
// (the stricter of the published figure and the authority rules):
//
//   half-width  = diameter/2 + horizontal clearance
//   half-height = diameter/2 + vertical   clearance
//
// Trees are drawn at ground level with their tree protection zone (TPZ) and
// structural root zone (SRZ) as full-depth bands, since a trench dug from the
// surface cuts roots at any depth. Footings are drawn with their zone of
// influence (load-spread lines from the underside edges). Clashes between the
// proposed trench and any zone are listed under the diagram.

import { useMemo } from 'react';
import { labelForKey, nominalDepthFor, assessSection } from '../utils/clearanceEngine';
import { tpzRadiusMm, srzRadiusMm, DEFAULT_FOOTING_ANGLE, TRENCH_SIDE_MM, TRENCH_BEDDING_MM } from '../utils/featureRules';
import { isNewFeature } from '../data/serviceOptions';
import RiskBadge from './RiskBadge';

function NumField({ label, value, placeholder, onChange }) {
  return (
    <label>
      <span>{label}</span>
      <input type="number" inputMode="decimal" value={value ?? ''} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function UnitField({ asset, onChange }) {
  return (
    <label>
      <span>Unit</span>
      <select value={asset.unit} onChange={(e) => onChange({ ...asset, unit: e.target.value })}>
        <option value="mm">mm</option>
        <option value="m">m</option>
      </select>
    </label>
  );
}

function TreeInputs({ asset, onChange }) {
  const tpz = tpzRadiusMm(asset.dbh);
  const srz = srzRadiusMm(asset.drb);
  return (
    <>
      <div className="sv-fields">
        <NumField label="X (trunk)" value={asset.x} placeholder="0"
          onChange={(v) => onChange({ ...asset, x: v })} />
        <NumField label="DBH (mm)" value={asset.dbh} placeholder="e.g. 400"
          onChange={(v) => onChange({ ...asset, dbh: v })} />
        <NumField label="Root buttress (mm)" value={asset.drb} placeholder="e.g. 500"
          onChange={(v) => onChange({ ...asset, drb: v })} />
        <UnitField asset={asset} onChange={onChange} />
      </div>
      <p className="sv-nominal">
        X uses the unit selected; trunk diameters are always mm.
        {tpz ? ` TPZ radius ${(tpz / 1000).toFixed(2)} m.` : ' Enter DBH to draw the TPZ.'}
        {srz ? ` SRZ radius ${(srz / 1000).toFixed(2)} m.` : ''}
      </p>
    </>
  );
}

function FoundationInputs({ asset, onChange }) {
  return (
    <>
      <div className="sv-fields">
        <NumField label="X (centre)" value={asset.x} placeholder="0"
          onChange={(v) => onChange({ ...asset, x: v })} />
        <NumField label="Width (mm)" value={asset.width} placeholder="e.g. 600"
          onChange={(v) => onChange({ ...asset, width: v })} />
        <NumField label="Underside depth (mm)" value={asset.depth} placeholder="e.g. 800"
          onChange={(v) => onChange({ ...asset, depth: v })} />
        <NumField label="Angle (°)" value={asset.angle} placeholder={String(DEFAULT_FOOTING_ANGLE)}
          onChange={(v) => onChange({ ...asset, angle: v })} />
        <UnitField asset={asset} onChange={onChange} />
      </div>
      <p className="sv-nominal">
        X uses the unit selected; footing sizes are always mm. The zone of influence spreads
        down from the underside edges at the angle given (from horizontal).
      </p>
    </>
  );
}

function AssetInputs({ asset, onChange }) {
  const nominal = nominalDepthFor(asset.key);
  const isCross = asset.orientation === 'perpendicular' || asset.orientation === 'skew';
  const isTree = asset.key === 'tree';
  const isFooting = asset.key === 'foundation';
  return (
    <div className="sv-asset-row">
      <div className="sv-asset-row__name">
        <span className={`sv-swatch sv-swatch--${isTree ? 'tree' : isFooting ? 'footing' : asset.role}`} />
        {asset.label}
        <span className="sv-role">
          {asset.role === 'proposed' ? 'Proposed' : isTree ? 'Tree' : isFooting ? 'Footing'
            : asset.orientation === 'skew' ? 'Skewed crossing'
              : asset.orientation === 'connection' ? 'Connection' : isCross ? 'Crossing' : 'Existing'}
        </span>
      </div>
      {isTree && <TreeInputs asset={asset} onChange={onChange} />}
      {isFooting && <FoundationInputs asset={asset} onChange={onChange} />}
      {!isTree && !isFooting && (
        <>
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
              <NumField label={isCross ? 'X (from)' : 'X'} value={asset.x} placeholder="0"
                onChange={(v) => onChange({ ...asset, x: v })} />
            )}
            <NumField label="Y (depth)" value={asset.y}
              placeholder={nominal ? String(nominal.nominalMm) : '0'}
              onChange={(v) => onChange({ ...asset, y: v })} />
            <NumField label="Diameter" value={asset.dia} placeholder="0"
              onChange={(v) => onChange({ ...asset, dia: v })} />
            <UnitField asset={asset} onChange={onChange} />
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
        </>
      )}
    </div>
  );
}

// Build the initial placeable-asset list for a highlight. Existing services
// prefill Y from the nominal depth of cover; trees and footings take their
// sizes from the form. `entryIndex` links each asset to its existing entry.
export function seedAssets(proposedKey, existing) {
  if (isNewFeature(proposedKey)) return []; // No pipe geometry for a tree or foundation.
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
    const base = {
      id: `existing-${i}`, entryIndex: i, role: 'existing', key: k,
      label: labelForKey(k), x: '', unit: 'mm',
    };
    if (k === 'tree') {
      list.push({ ...base, orientation: 'parallel', dbh: e.tree?.dbh_mm ?? '', drb: e.tree?.drb_mm ?? '' });
      return;
    }
    if (k === 'foundation') {
      const f = e.foundation ?? {};
      list.push({
        ...base, orientation: 'parallel',
        width: f.width_mm ?? '', depth: f.depth_mm ?? '', angle: f.angle_deg ?? '',
      });
      return;
    }
    const nominal = nominalDepthFor(k);
    list.push({
      ...base,
      orientation: e.orientation || 'parallel',
      extent: 'across',
      y: nominal ? String(nominal.nominalMm) : '',
      dia: '',
    });
  });
  return list;
}

// Inputs + the visible diagram. Placement state is owned by the page so it
// survives tab/section switches and can be rendered for every section at export.
export default function SectionView({ annotation, assets, onAssetsChange }) {
  const list = assets ?? [];
  const updateAsset = (next) =>
    onAssetsChange(list.map((a) => (a.id === next.id ? next : a)));

  return (
    <div className="tab-panel section-view">
      <p className="callout">
        Place each asset by its centre coordinate and diameter. A red no-go zone is drawn
        around every existing asset from its governing clearance to the proposed service
        (zone edge = radius + clearance). Trees show their root protection zones and
        footings their zone of influence. Keep the proposed trench clear of every zone —
        the trench is taken as the pipe plus {TRENCH_SIDE_MM} mm each side and
        {` ${TRENCH_BEDDING_MM}`} mm bedding below.
      </p>

      <div className="sv-inputs">
        {list.map((a) => (
          <AssetInputs key={a.id} asset={a} onChange={updateAsset} />
        ))}
      </div>

      <SectionDiagram annotation={annotation} assets={list} svgId="section-view-svg" />
    </div>
  );
}

const fmtMm = (mm) => (Math.abs(mm) >= 1000 ? `${(mm / 1000).toFixed(mm % 1000 ? 2 : 0)} m` : `${Math.round(mm)} mm`);

// Nice round gridline step in mm for the given world span.
const gridStep = (spanMm) => {
  const target = spanMm / 6;
  const pow = Math.pow(10, Math.floor(Math.log10(target)));
  const candidates = [1, 2, 2.5, 5, 10].map((m) => m * pow);
  return candidates.find((c) => c >= target) ?? candidates[candidates.length - 1];
};

// Pure diagram: given placements, draw the scaled cross-section. Rendered both
// on screen and (hidden) once per section so the PDF can include them all.
export function SectionDiagram({ annotation, assets, svgId }) {
  const list = assets ?? [];
  const { model } = useMemo(() => assessSection(annotation, list), [annotation, list]);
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
    const offX = pad + (availW - worldW * scale) / 2;
    const offY = pad + (availH - worldH * scale) / 2;
    const sx = (xmm) => offX + (xmm - minX) * scale;
    const sy = (ymm) => offY + (ymm - minY) * scale;
    return { sx, sy, scale, minX, maxX, minY, maxY, pad };
  }, [model.bounds]);

  if (!anyPlaced || !geom) {
    return (
      <p className="sv-empty">
        Enter X, Y and diameter for at least one asset (or X for a tree, or X, width and
        depth for a footing) to draw the section.
      </p>
    );
  }

  const leftPx = geom.sx(geom.minX);
  const rightPx = geom.sx(geom.maxX);
  const topPx = geom.sy(geom.minY);
  const bottomPx = geom.sy(geom.maxY);
  const groundPx = geom.sy(0);
  const fullW = rightPx - leftPx;
  const clipId = `${svgId}-clip`;

  const crossing = model.placed.filter((p) => p.kind === 'crossing');
  const parallel = model.placed.filter((p) => p.kind === 'parallel');
  const trees = model.placed.filter((p) => p.kind === 'tree');
  const footings = model.placed.filter((p) => p.kind === 'foundation');

  const gridLines = () => {
    const stepX = gridStep(geom.maxX - geom.minX);
    const stepY = gridStep(geom.maxY - geom.minY);
    const lines = [];
    const startX = Math.ceil(geom.minX / stepX) * stepX;
    for (let i = 0, x = startX; x <= geom.maxX; i++, x = startX + i * stepX) {
      lines.push(<line key={`gx${i}`} className="sv-grid" x1={geom.sx(x)} y1={topPx} x2={geom.sx(x)} y2={bottomPx} />);
      lines.push(<text key={`tx${i}`} className="sv-tick" x={geom.sx(x)} y={bottomPx + 14} textAnchor="middle">{fmtMm(x)}</text>);
    }
    const startY = Math.ceil(geom.minY / stepY) * stepY;
    for (let i = 0, y = startY; y <= geom.maxY; i++, y = startY + i * stepY) {
      lines.push(<line key={`gy${i}`} className="sv-grid" x1={leftPx} y1={geom.sy(y)} x2={rightPx} y2={geom.sy(y)} />);
      lines.push(<text key={`ty${i}`} className="sv-tick" x={leftPx - 6} y={geom.sy(y) + 3} textAnchor="end">{fmtMm(y)}</text>);
    }
    return lines;
  };

  return (
    <div className="sv-stage-wrap">
      <svg
        className="sv-stage"
        id={svgId}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label="Scaled cross-section of assets and clearance zones"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={leftPx} y={topPx} width={fullW} height={bottomPx - topPx} />
          </clipPath>
        </defs>

        {/* sky (above ground) and earth (below ground). Ground = Y 0. */}
        <rect className="sv-sky" x={leftPx} y={topPx} width={fullW} height={Math.max(0, groundPx - topPx)} />
        <rect className="sv-earth" x={leftPx} y={groundPx} width={fullW} height={Math.max(0, bottomPx - groundPx)} />

        <g clipPath={`url(#${clipId})`}>
          {/* tree root zones: full-depth bands, TPZ then SRZ on top */}
          {trees.map((t) => (
            <g key={`tz${t.id}`}>
              {t.tpz && (
                <rect className="sv-tpz" x={geom.sx(t.cx - t.tpz)} y={groundPx}
                  width={t.tpz * 2 * geom.scale} height={Math.max(0, bottomPx - groundPx)} />
              )}
              {t.srz && (
                <rect className="sv-srz" x={geom.sx(t.cx - t.srz)} y={groundPx}
                  width={t.srz * 2 * geom.scale} height={Math.max(0, bottomPx - groundPx)} />
              )}
            </g>
          ))}

          {/* footing zones of influence */}
          {footings.map((f) => {
            const spread = (geom.maxY - f.depth) / Math.tan((Math.min(80, Math.max(10, f.angle)) * Math.PI) / 180);
            const l = f.cx - f.width / 2;
            const r = f.cx + f.width / 2;
            const pts = [
              [l, f.depth], [r, f.depth], [r + spread, geom.maxY], [l - spread, geom.maxY],
            ].map(([x, y]) => `${geom.sx(x)},${geom.sy(y)}`).join(' ');
            return <polygon key={`fz${f.id}`} className="sv-influence" points={pts} />;
          })}

          {/* crossing no-go bands (extent-aware) */}
          {crossing.map((p) => {
            if (!p.zone || p.zone.halfH == null) return null;
            const hClear = p.zone.halfW != null ? (p.zone.halfW - p.r) * geom.scale : 0;
            let zx = leftPx, zw = fullW;
            if (p.extent === 'left' && p.cx !== null) {
              zw = Math.max(0, geom.sx(p.cx) + hClear - leftPx);
            } else if (p.extent === 'right' && p.cx !== null) {
              zx = geom.sx(p.cx) - hClear; zw = Math.max(0, rightPx - zx);
            }
            return (
              <rect key={`cz${p.id}`} className="sv-zone sv-zone--band" x={zx}
                y={geom.sy(p.cy - p.zone.halfH)} width={zw} height={p.zone.halfH * 2 * geom.scale} />
            );
          })}
        </g>

        <line className="sv-ground-line" x1={leftPx} y1={groundPx} x2={rightPx} y2={groundPx} />
        <text className="sv-ground-label" x={rightPx - 4} y={groundPx - 5} textAnchor="end">0 m — ground level</text>
        <line className="sv-datum" x1={geom.sx(0)} y1={topPx} x2={geom.sx(0)} y2={bottomPx} />
        <text className="sv-datum-label" x={geom.sx(0) + 3} y={topPx + 9} textAnchor="start">X = 0</text>

        {gridLines()}

        <text className="sv-axis" x={VIEW_W / 2} y={VIEW_H - 4} textAnchor="middle">Horizontal offset (X)</text>
        <text className="sv-axis" x={12} y={VIEW_H / 2} textAnchor="middle" transform={`rotate(-90 12 ${VIEW_H / 2})`}>Depth (Y)</text>

        {/* crossing pipe bands (the pipe itself, seen edge-on) */}
        {crossing.map((p) => {
          const rr = Math.max(p.r * geom.scale, 2);
          const cyTop = geom.sy(p.cy) - rr;
          let bx = leftPx, bw = fullW;
          if (p.extent === 'left' && p.cx !== null) {
            bw = Math.max(0, geom.sx(p.cx) - leftPx);
          } else if (p.extent === 'right' && p.cx !== null) {
            bx = geom.sx(p.cx); bw = Math.max(0, rightPx - bx);
          }
          return (
            <g key={`cb${p.id}`}>
              <rect className={`sv-band sv-band--${p.role}`} x={bx} y={cyTop} width={bw} height={rr * 2} />
              <line className="sv-band__center" x1={bx} y1={geom.sy(p.cy)} x2={bx + bw} y2={geom.sy(p.cy)} />
              {p.extent === 'left' && p.cx !== null && (
                <line className="sv-band__cap" x1={bx + bw} y1={cyTop} x2={bx + bw} y2={cyTop + rr * 2} />
              )}
              {p.extent === 'right' && p.cx !== null && (
                <line className="sv-band__cap" x1={bx} y1={cyTop} x2={bx} y2={cyTop + rr * 2} />
              )}
              <text className="sv-label" x={bx + 6} y={cyTop - 3} textAnchor="start">
                ✛ {shortLabel(p.label)} (crossing)
              </text>
            </g>
          );
        })}

        {/* footings: stem wall from ground + footing pad */}
        {footings.map((f) => {
          const thick = Math.min(300, f.depth);
          const wall = Math.min(f.width, 200);
          return (
            <g key={`f${f.id}`}>
              <rect className="sv-footing sv-footing--wall" x={geom.sx(f.cx - wall / 2)} y={geom.sy(0)}
                width={wall * geom.scale} height={Math.max(0, (f.depth - thick) * geom.scale)} />
              <rect className="sv-footing" x={geom.sx(f.cx - f.width / 2)} y={geom.sy(f.depth - thick)}
                width={f.width * geom.scale} height={thick * geom.scale} />
              <text className="sv-label" x={geom.sx(f.cx)} y={geom.sy(f.depth) + 12} textAnchor="middle">
                Footing · {f.angle}° zone
              </text>
            </g>
          );
        })}

        {/* parallel no-go zones */}
        {parallel.map((p) =>
          p.zone && p.zone.halfW != null ? (
            <rect key={`z${p.id}`} className="sv-zone" x={geom.sx(p.cx - p.zone.halfW)}
              y={geom.sy(p.cy - p.zone.halfH)} width={p.zone.halfW * 2 * geom.scale}
              height={p.zone.halfH * 2 * geom.scale} />
          ) : null,
        )}

        {/* proposed trench outline (pipe + working space + bedding) */}
        {parallel.filter((p) => p.role === 'proposed').map((p) => (
          <rect key={`tr${p.id}`} className="sv-trench"
            x={geom.sx(p.cx - p.r - TRENCH_SIDE_MM)} y={groundPx}
            width={(p.r + TRENCH_SIDE_MM) * 2 * geom.scale}
            height={Math.max(0, (p.cy + p.r + TRENCH_BEDDING_MM) * geom.scale)} />
        ))}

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

        {/* trees: trunk + canopy above ground */}
        {trees.map((t) => {
          const x = geom.sx(t.cx);
          const trunkW = Math.max(t.r * 2 * geom.scale, 4);
          const h = Math.max(18, (groundPx - topPx) * 0.7);
          return (
            <g key={`t${t.id}`}>
              <rect className="sv-trunk" x={x - trunkW / 2} y={groundPx - h} width={trunkW} height={h} />
              <circle className="sv-canopy" cx={x} cy={groundPx - h} r={Math.max(10, h * 0.45)} />
              <text className="sv-label" x={x} y={groundPx + 12} textAnchor="middle">
                Tree{t.tpz ? ` · TPZ ${fmtMm(t.tpz)}` : ''}{t.srz ? ` · SRZ ${fmtMm(t.srz)}` : ''}
              </text>
            </g>
          );
        })}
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
        {trees.map((t) => (
          <li key={`lt${t.id}`}>
            <span className="sv-swatch sv-swatch--tree" />
            <strong>Tree</strong>:{' '}
            {t.tpz ? <>TPZ ±{fmtMm(t.tpz)}</> : <>TPZ not drawn — enter DBH</>}
            {t.srz ? <>, SRZ ±{fmtMm(t.srz)}</> : <>, SRZ not drawn — enter root buttress diameter</>} from the trunk
          </li>
        ))}
        {footings.map((f) => (
          <li key={`lf${f.id}`}>
            <span className="sv-swatch sv-swatch--footing" />
            <strong>Footing</strong>: zone of influence at {f.angle}° from the underside edges
          </li>
        ))}
      </ul>

      {model.conflicts.length > 0 ? (
        <ul className="sv-conflicts">
          {model.conflicts.map((c, i) => (
            <li key={i}><RiskBadge level={c.severity} compact /> {c.message}</li>
          ))}
        </ul>
      ) : model.placed.some((p) => p.role === 'proposed') && model.placed.length > 1 ? (
        <p className="sv-ok">✓ Proposed trench is clear of every drawn zone.</p>
      ) : null}
    </div>
  );
}

// Trim long asset labels for on-plot text.
function shortLabel(label) {
  if (label.length <= 22) return label;
  return `${label.slice(0, 20)}…`;
}
