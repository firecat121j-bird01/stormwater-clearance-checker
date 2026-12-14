// Plan page images, paper sizes and close-up crops.
//
// Every page of a plan is rendered to a PNG data URL once and cached, so the
// viewer, the side-panel close-ups and the PDF report all use the same pixels.
// Highlight points are stored as fractions of that image (0–1), which makes
// them independent of the render resolution.

const PDF_RENDER_SCALE = 2.5; // pdf.js scale: crisp when zooming in
const PT_TO_MM = 25.4 / 72;

let pdfjsPromise = null;
async function getPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjs = await import('pdfjs-dist');
      const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
      // Single-file build inlines the worker as a data: URI, which the browser
      // won't spawn as a Worker; re-wrap as a blob URL (same origin).
      try {
        const blob = await (await fetch(workerUrl)).blob();
        pdfjs.GlobalWorkerOptions.workerSrc = URL.createObjectURL(blob);
      } catch {
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      }
      return pdfjs;
    })();
  }
  return pdfjsPromise;
}

const docCache = new Map(); // plan key -> Promise<PDFDocumentProxy>
const pageCache = new Map(); // `${planKey}#${page}` -> Promise<PageImage>

function planKey(plan) {
  return plan.id ?? plan.url ?? plan.name;
}

function loadPdf(plan) {
  const key = planKey(plan);
  if (!docCache.has(key)) {
    docCache.set(key, (async () => {
      const pdfjs = await getPdfjs();
      const source = plan._file ?? plan.url;
      const task = source instanceof Blob
        ? pdfjs.getDocument({ data: await source.arrayBuffer() })
        : pdfjs.getDocument(source);
      return task.promise;
    })().catch((e) => { docCache.delete(key); throw e; }));
  }
  return docCache.get(key);
}

export const isPdfPlan = (plan) => plan?.file_type === 'application/pdf';

/**
 * Render one page of a plan.
 * @returns {Promise<{dataUrl:string, pageCount:number, width:number, height:number,
 *   paperMm: {w:number,h:number}|null}>} width/height are the image's pixel size;
 *   paperMm is the sheet size for PDFs (null for images: their paper size is unknown).
 */
export function getPageImage(plan, page = 1) {
  const key = `${planKey(plan)}#${isPdfPlan(plan) ? page : 1}`;
  if (!pageCache.has(key)) {
    pageCache.set(key, (async () => {
      if (isPdfPlan(plan)) {
        const pdf = await loadPdf(plan);
        const p = await pdf.getPage(page);
        const base = p.getViewport({ scale: 1 });
        const viewport = p.getViewport({ scale: PDF_RENDER_SCALE });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        await p.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        return {
          dataUrl: canvas.toDataURL('image/png'),
          pageCount: pdf.numPages,
          width: canvas.width,
          height: canvas.height,
          paperMm: { w: base.width * PT_TO_MM, h: base.height * PT_TO_MM },
        };
      }
      const img = await loadImage(plan.url);
      return {
        dataUrl: plan.url,
        pageCount: 1,
        width: img.naturalWidth,
        height: img.naturalHeight,
        paperMm: null,
      };
    })().catch((e) => { pageCache.delete(key); throw e; }));
  }
  return pageCache.get(key);
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function pointsOf(a) {
  if (a.points && a.points.length >= 2) return a.points;
  if (a.rect) {
    const { x, y, w, h } = a.rect;
    return [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }];
  }
  return [];
}

/**
 * Cut a close-up of one highlight out of its page image, with the outline drawn
 * on top and some surrounding context so the services can be traced.
 * @param {string} imgSrc page image
 * @param {object} annotation highlight with points (fractions)
 * @param {{measurements?: Array, maxPx?: number, label?: string}} [opts]
 * @returns {Promise<{dataUrl:string,w:number,h:number}>}
 */
export async function cropHighlight(imgSrc, annotation, opts = {}) {
  const { measurements = [], maxPx = 900, label } = opts;
  const pts = pointsOf(annotation);
  if (pts.length < 2) throw new Error('Highlight has no shape');
  const img = await loadImage(imgSrc);
  const W = img.naturalWidth, H = img.naturalHeight;

  // Bounding box in pixels, padded by 35 % (at least 60 px) on every side.
  const xs = pts.map((p) => p.x * W), ys = pts.map((p) => p.y * H);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const pad = Math.max(60, 0.35 * Math.max(x1 - x0, y1 - y0));
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
  x1 = Math.min(W, x1 + pad); y1 = Math.min(H, y1 + pad);
  const cw = Math.max(1, x1 - x0), ch = Math.max(1, y1 - y0);

  const scale = Math.min(1.5, maxPx / Math.max(cw, ch));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(cw * scale);
  canvas.height = Math.round(ch * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, x0, y0, cw, ch, 0, 0, canvas.width, canvas.height);

  const tx = (p) => ((p.x * W) - x0) * scale;
  const ty = (p) => ((p.y * H) - y0) * scale;

  // outline
  ctx.save();
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(tx(p), ty(p)) : ctx.moveTo(tx(p), ty(p))));
  ctx.closePath();
  ctx.fillStyle = 'rgba(31,79,156,0.08)';
  ctx.fill();
  ctx.lineJoin = 'round';
  const lw = Math.max(1, Math.max(canvas.width, canvas.height) / 450);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5 * lw; ctx.stroke();
  ctx.strokeStyle = '#1f4f9c'; ctx.lineWidth = 2.5 * lw; ctx.stroke();
  ctx.restore();

  // measured separations, drawn as dimension lines
  // Text and line sizes follow the close-up's size so they stay legible when
  // the image is shrunk into the side panel or the PDF.
  const k = Math.max(1, Math.max(canvas.width, canvas.height) / 450);
  for (const m of measurements) {
    if (!m?.a || !m?.b) continue;
    drawDimension(ctx, { x: tx(m.a), y: ty(m.a) }, { x: tx(m.b), y: ty(m.b) }, m.text, m.ok, k);
  }

  if (label) {
    ctx.font = 'bold 15px sans-serif';
    const w = ctx.measureText(label).width + 14;
    ctx.fillStyle = 'rgba(40,59,125,0.92)';
    ctx.fillRect(6, 6, w, 24);
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 13, 18);
  }
  return { dataUrl: canvas.toDataURL('image/png'), w: canvas.width, h: canvas.height };
}

/** Dimension line with end ticks and a boxed value. ok: true / false / undefined. */
export function drawDimension(ctx, a, b, text, ok, k = 1) {
  const colour = ok === false ? '#c22525' : ok === true ? '#1d7a3a' : '#283b7d';
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const nx = -Math.sin(ang) * 7 * k, ny = Math.cos(ang) * 7 * k;
  ctx.save();
  ctx.lineCap = 'round';
  for (const [w, c] of [[5, '#fff'], [2.2, colour]]) {
    ctx.strokeStyle = c; ctx.lineWidth = w * k;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    ctx.moveTo(a.x - nx, a.y - ny); ctx.lineTo(a.x + nx, a.y + ny);
    ctx.moveTo(b.x - nx, b.y - ny); ctx.lineTo(b.x + nx, b.y + ny);
    ctx.stroke();
  }
  if (text) {
    ctx.font = `bold ${Math.round(13 * k)}px sans-serif`;
    const tw = ctx.measureText(text).width + 10 * k;
    const th = 20 * k;
    // Beside the line rather than on it, so the line stays visible.
    const mx = (a.x + b.x) / 2 + Math.abs(nx) * 2 + tw / 2, my = (a.y + b.y) / 2;
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = colour; ctx.lineWidth = 1.5 * k;
    ctx.fillRect(mx - tw / 2, my - th / 2, tw, th);
    ctx.strokeRect(mx - tw / 2, my - th / 2, tw, th);
    ctx.fillStyle = colour;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, mx, my);
  }
  ctx.restore();
}
