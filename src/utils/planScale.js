// Drawing scale per plan page, and distance measurement.
//
// A scale is stored as metres per pixel of the rendered page image (the same
// image the highlight fractions refer to). It is set in one of two ways:
//   - ratio:      "1:500" on a known sheet. PDFs know their own sheet size;
//                 for images the engineer picks the sheet (A0–A4).
//   - calibrated: click two points a known real distance apart.
// Scales are kept in this browser (localStorage). Every measurement saved with
// a section also records the scale it was made with, so the saved value does
// not depend on the scale being available later.

export const SHEETS = {
  A0: [1189, 841],
  A1: [841, 594],
  A2: [594, 420],
  A3: [420, 297],
  A4: [297, 210],
};

const storeKey = (planId, page) => `cc-scale:${planId}:${page ?? 1}`;

export function loadScale(planId, page) {
  try {
    const s = JSON.parse(localStorage.getItem(storeKey(planId, page)) ?? 'null');
    return s && Number.isFinite(s.mPerPx) && s.mPerPx > 0 ? s : null;
  } catch {
    return null;
  }
}

export function saveScale(planId, page, scale) {
  try {
    if (scale) localStorage.setItem(storeKey(planId, page), JSON.stringify(scale));
    else localStorage.removeItem(storeKey(planId, page));
  } catch { /* private mode: scale lasts for this visit only */ }
}

/** Parse "1:500", "1 : 500", "500" → 500. */
export function parseRatio(text) {
  const m = String(text ?? '').trim().match(/^(?:1\s*:\s*)?(\d+(?:\.\d+)?)$/);
  const n = m ? parseFloat(m[1]) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Scale from a drawing ratio.
 * @param {number} ratio  e.g. 500 for 1:500
 * @param {{width:number,height:number,paperMm:{w:number,h:number}|null}} pageImg
 * @param {string} [sheet] A0–A4, needed when the page has no paper size (images)
 */
export function scaleFromRatio(ratio, pageImg, sheet) {
  let paperW;
  if (pageImg.paperMm) {
    paperW = pageImg.paperMm.w;
  } else {
    const dims = SHEETS[sheet];
    if (!dims) return null;
    // Match the sheet's orientation to the image's.
    const landscape = pageImg.width >= pageImg.height;
    paperW = landscape ? Math.max(...dims) : Math.min(...dims);
  }
  const mmPerPx = paperW / pageImg.width; // paper mm per image pixel
  return {
    mPerPx: (mmPerPx * ratio) / 1000,
    method: 'ratio',
    ratio,
    sheet: pageImg.paperMm ? null : sheet,
    label: `1:${fmtNum(ratio)}${pageImg.paperMm ? '' : ` at ${sheet}`}`,
  };
}

/** Scale from two clicked points (fractions) a known distance apart. */
export function scaleFromCalibration(a, b, metres, pageImg) {
  const px = pxDistance(a, b, pageImg);
  if (!(px > 0) || !(metres > 0)) return null;
  return {
    mPerPx: metres / px,
    method: 'calibrated',
    calibration: { a, b, metres },
    label: `calibrated (${fmtNum(metres)} m ref.)`,
  };
}

export function pxDistance(a, b, pageImg) {
  return Math.hypot((b.x - a.x) * pageImg.width, (b.y - a.y) * pageImg.height);
}

/** Real distance in metres between two fraction points. */
export function metresBetween(a, b, pageImg, scale) {
  if (!scale) return null;
  return pxDistance(a, b, pageImg) * scale.mPerPx;
}

export function fmtNum(n) {
  return Number.isInteger(n) ? String(n) : String(+n.toFixed(2));
}

/** "0.45 m" / "12.3 m" */
export function fmtMetres(m) {
  if (!Number.isFinite(m)) return '—';
  return m < 10 ? `${m.toFixed(2)} m` : `${m.toFixed(1)} m`;
}
