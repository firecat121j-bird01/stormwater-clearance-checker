// Zoomed-in picture of one highlighted section, cut from its plan page, with
// any measured separations drawn as dimension lines.

import { useEffect, useState } from 'react';
import { getPageImage, cropHighlight } from '../utils/planPages';
import { assessPair } from '../utils/clearanceEngine';

/** Measured separations of a section, in the form cropHighlight draws. */
export function measurementsFor(annotation) {
  return (annotation?.existing ?? []).flatMap((e) => {
    const m = e.measured_h;
    if (!m?.a || !m?.b || (m.page ?? annotation.page ?? 1) !== (annotation.page ?? 1)) return [];
    const st = assessPair(annotation.proposed_key, e, { proposedOwner: annotation.proposed_authority }).measured?.status;
    return [{ a: m.a, b: m.b, text: `${(m.mm / 1000).toFixed(2)} m`, ok: st === 'ok' ? true : st === 'fail' ? false : undefined }];
  });
}

export default function HighlightCloseUp({ plan, annotation, number, onClick }) {
  const [img, setImg] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setImg(null);
    setFailed(false);
    if (!plan || !annotation) return undefined;
    getPageImage(plan, annotation.page ?? 1)
      .then((page) => cropHighlight(page.dataUrl, annotation, {
        measurements: measurementsFor(annotation), maxPx: 640,
      }))
      .then((r) => { if (!cancelled) setImg(r.dataUrl); })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [plan, annotation]);

  if (failed) return null;
  return (
    <button
      type="button"
      className="closeup"
      onClick={onClick}
      title="Show this section on the plan"
      aria-label={`Close-up of section ${number}. Show it on the plan.`}
    >
      {img ? <img src={img} alt="" /> : <span className="closeup__loading">Loading close-up…</span>}
      <span className="closeup__tag">
        Section {number}{(annotation.page ?? 1) > 1 ? ` · page ${annotation.page}` : ''} · show on plan
      </span>
    </button>
  );
}
