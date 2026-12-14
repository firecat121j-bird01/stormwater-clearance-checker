// Sits directly over the plan image inside the zoom-transformed stage, so
// highlights scale/pan with the plan automatically. Highlights are POLYGONS
// stored as fractional points [{x,y}, …] (0..1). Older rectangle annotations
// (with a.rect and no a.points) still render via a derived 4-point polygon.

import RiskBadge from './RiskBadge';

const pct = (f) => `${f * 100}%`;

// Points for an annotation: prefer polygon, else derive from its rect.
export function pointsOf(a) {
  if (a.points && a.points.length >= 2) return a.points;
  if (a.rect) {
    const { x, y, w, h } = a.rect;
    return [
      { x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h },
    ];
  }
  return [];
}

function centroid(pts) {
  if (!pts.length) return { x: 0, y: 0 };
  const s = pts.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
  return { x: s.x / pts.length, y: s.y / pts.length };
}

export default function HighlightLayer({
  annotations,
  displayWidth,
  displayHeight,
  draftPoints, // in-progress polygon points (fractions)
  cursor, // live cursor point (fractions) for the rubber-band segment
  selectedId,
  onSelect,
  riskById, // { [annotationId]: 'low'|'medium'|'high'|'critical' }
  pendingPoints, // highlight awaiting the note form
  measures = [], // dimension lines [{ a, b, status: 'ok'|'fail'|'tool'|'draft'|... }]
  pickPoints, // points clicked so far while measuring / calibrating
}) {
  // Round dots of a fixed screen size (the viewBox stretches on each axis).
  const dot = (p, r, cls, key) => (displayWidth > 0 && displayHeight > 0 ? (
    <ellipse key={key} className={cls} cx={p.x * 100} cy={p.y * 100}
      rx={r * 100 / displayWidth} ry={r * 100 / displayHeight} />
  ) : null);
  return (
    <svg className="highlight-layer" viewBox="0 0 100 100" preserveAspectRatio="none">
      {annotations.map((a, i) => {
        const pts = pointsOf(a);
        if (pts.length < 3) return null;
        const risk = riskById?.[a.id];
        const c = centroid(pts);
        const poly = pts.map((p) => `${p.x * 100},${p.y * 100}`).join(' ');
        return (
          <g key={a.id} className="hl-group" onClick={(e) => { e.stopPropagation(); onSelect(a); }}>
            <polygon
              className={`hl-poly hl-poly--${risk ?? 'none'} ${selectedId === a.id ? 'hl-poly--selected' : ''}`}
              points={poly}
            />
            <g className="hl-tag" transform={`translate(${c.x * 100} ${c.y * 100})`}>
              <circle className="hl-tag__bg" r="0.35" />
              <text className="hl-tag__num" textAnchor="middle" dominantBaseline="central">{i + 1}</text>
            </g>
          </g>
        );
      })}

      {pendingPoints?.length >= 3 && (
        <polygon
          className="hl-pending"
          points={pendingPoints.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
        />
      )}

      {/* dimension lines: measurements and scale calibration */}
      {measures.map((m, i) => (
        <g key={`m${i}`} className={`hl-measure hl-measure--${m.status ?? 'none'}`}>
          <line className="hl-measure__halo" x1={m.a.x * 100} y1={m.a.y * 100} x2={m.b.x * 100} y2={m.b.y * 100} />
          <line className="hl-measure__line" x1={m.a.x * 100} y1={m.a.y * 100} x2={m.b.x * 100} y2={m.b.y * 100} />
          {dot(m.a, 4, 'hl-measure__end', 'a')}
          {dot(m.b, 4, 'hl-measure__end', 'b')}
        </g>
      ))}
      {pickPoints?.map((p, i) => dot(p, 4, 'hl-measure__end hl-measure__end--pick', `p${i}`))}

      {/* in-progress polygon */}
      {draftPoints && draftPoints.length > 0 && (
        <g className="hl-draft">
          {draftPoints.length >= 3 && (
            <polygon
              className="hl-draft__fill"
              points={draftPoints.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
            />
          )}
          {draftPoints.length >= 2 && (
            <>
              <polyline
                className="hl-draft__halo"
                points={draftPoints.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
              />
              <polyline
                className="hl-draft__line"
                points={draftPoints.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
              />
            </>
          )}
          {cursor && draftPoints.length >= 1 && (
            <line
              className="hl-draft__rubber"
              x1={draftPoints[draftPoints.length - 1].x * 100}
              y1={draftPoints[draftPoints.length - 1].y * 100}
              x2={cursor.x * 100}
              y2={cursor.y * 100}
            />
          )}
          {cursor && draftPoints.length >= 2 && (
            <line
              className="hl-draft__close"
              x1={cursor.x * 100}
              y1={cursor.y * 100}
              x2={draftPoints[0].x * 100}
              y2={draftPoints[0].y * 100}
            />
          )}
          {/* Convert pixel radii separately because the viewBox stretches on each axis. */}
          {displayWidth > 0 && displayHeight > 0 && draftPoints.map((p, i) => {
            const radius = i === 0 ? 4 : 3;
            return (
              <ellipse
                key={i}
                className={i === 0 ? 'hl-draft__dot hl-draft__dot--first' : 'hl-draft__dot'}
                cx={p.x * 100} cy={p.y * 100}
                rx={radius * 100 / displayWidth} ry={radius * 100 / displayHeight}
              >
                {i === 0 && <title>First corner: click it to close the shape</title>}
              </ellipse>
            );
          })}
        </g>
      )}
    </svg>
  );
}
