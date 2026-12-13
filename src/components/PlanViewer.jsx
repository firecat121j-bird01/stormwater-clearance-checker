// Renders the plan (image directly; PDFs via pdf.js to a canvas image),
// provides wheel/button zoom + drag pan, and drag-to-draw highlights.

import { useCallback, useEffect, useRef, useState } from 'react';
import HighlightLayer from './HighlightLayer';
import ZoomControls from './ZoomControls';

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 12;

async function renderPdfPage(source, pageNum) {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url'))
    .default;
  // Single-file build inlines the worker as a data: URI, which the browser
  // won't spawn as a Worker; re-wrap as a blob URL (same origin).
  try {
    const blob = await (await fetch(workerUrl)).blob();
    pdfjs.GlobalWorkerOptions.workerSrc = URL.createObjectURL(blob);
  } catch {
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  }

  const loadingTask =
    source instanceof Blob
      ? pdfjs.getDocument({ data: await source.arrayBuffer() })
      : pdfjs.getDocument(source);

  const pdf = await loadingTask.promise;
  const page = await pdf.getPage(pageNum);
  const viewport = page.getViewport({ scale: 2.5 }); // crisp for zooming in
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  await page.render({ canvasContext: canvas.getContext('2d'), viewport })
    .promise;
  return { dataUrl: canvas.toDataURL('image/png'), pageCount: pdf.numPages };
}

// ---- polygon validity (fractions of the image) ----
function polygonArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    a += p.x * q.y - q.x * p.y;
  }
  return Math.abs(a) / 2;
}
function segmentsCross(a, b, c, d) {
  const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}
function selfIntersects(pts) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(i - j) <= 1 || (i === 0 && j === n - 1)) continue; // neighbours share a corner
      if (segmentsCross(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) return true;
    }
  }
  return false;
}
/** Why a draft polygon can't be closed yet, or null when it can. */
export function polygonProblem(pts) {
  if (pts.length < 3) return `Place at least 3 corners (${pts.length} so far)`;
  if (polygonArea(pts) < 1e-6) return 'The corners are in a line — spread them out';
  if (selfIntersects(pts)) return 'The edges cross — undo the last point';
  return null;
}

export default function PlanViewer({
  plan,
  annotations,
  selectedId,
  onSelectAnnotation,
  onHighlightDrawn, // (rectFractions) => void
  pendingRect, // rect shown while the form is open
  riskById,
  onImageReady, // (dataUrlOrUrl) => void — for PDF export
  mode: modeProp, // optional: controlled drawing mode ('pan' | 'highlight')
  onModeChange, // optional: (mode) => void
  aside, // optional: panel docked to the right of the plan
  toolbarExtra, // optional: extra controls at the right end of the toolbar
  layoutKey, // optional: changes when the space around the plan changes (refit)
}) {
  const containerRef = useRef(null);
  const stageRef = useRef(null);

  const [imgSrc, setImgSrc] = useState(null);
  const [imgDims, setImgDims] = useState({ w: 0, h: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);

  const [zoom, setZoom] = useState(1);
  // Current zoom for the (once-registered) wheel handler. Kept outside the
  // state updater so StrictMode's double-invoked updaters can't apply the
  // offset change twice.
  const zoomRef = useRef(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  // Drawing mode can be driven from outside (e.g. a "Start highlight" button).
  const [modeState, setModeState] = useState('pan');
  const mode = modeProp ?? modeState;
  const setMode = (m) => (onModeChange ? onModeChange(m) : setModeState(m));

  const dragState = useRef(null); // pan drag
  const [polyPoints, setPolyPoints] = useState([]); // in-progress polygon (fractions)
  const [cursor, setCursor] = useState(null); // live cursor for rubber-band

  // ---- load plan (image or PDF page) ----
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        if (plan.file_type === 'application/pdf') {
          const source = plan._file ?? plan.url;
          const { dataUrl, pageCount: n } = await renderPdfPage(source, page);
          if (cancelled) return;
          setImgSrc(dataUrl);
          onImageReady?.(dataUrl);
          setPageCount(n);
        } else {
          if (cancelled) return;
          setImgSrc(plan.url);
          onImageReady?.(plan.url);
          setPageCount(1);
        }
      } catch (e) {
        if (!cancelled) setLoadError(`Could not load plan: ${e.message ?? e}`);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [plan, page]);

  // ---- fit to view when image dimensions known ----
  const fitToView = useCallback(() => {
    const c = containerRef.current;
    if (!c || !imgDims.w) return;
    const pad = 32;
    const scale = Math.min(
      (c.clientWidth - pad) / imgDims.w,
      (c.clientHeight - pad) / imgDims.h,
      1.5
    );
    zoomRef.current = Math.max(scale, MIN_ZOOM);
    setZoom(zoomRef.current);
    setOffset({
      x: (c.clientWidth - imgDims.w * scale) / 2,
      y: (c.clientHeight - imgDims.h * scale) / 2,
    });
  }, [imgDims]);

  useEffect(() => {
    fitToView();
  }, [fitToView]);

  // Refit once the panel beside the plan opens or closes.
  useEffect(() => {
    if (layoutKey === undefined) return undefined;
    const id = requestAnimationFrame(() => fitToView());
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutKey]);

  // ---- zoom helpers (anchored to a point in container coords) ----
  function zoomAt(factor, cx, cy) {
    const prev = zoomRef.current;
    const next = Math.min(Math.max(prev * factor, MIN_ZOOM), MAX_ZOOM);
    const ratio = next / prev;
    zoomRef.current = next;
    setZoom(next);
    setOffset((o) => ({
      x: cx - (cx - o.x) * ratio,
      y: cy - (cy - o.y) * ratio,
    }));
  }

  function handleWheel(e) {
    e.preventDefault();
    const rect = containerRef.current.getBoundingClientRect();
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    zoomAt(factor, e.clientX - rect.left, e.clientY - rect.top);
  }

  // native listener so preventDefault works (React wheel is passive)
  useEffect(() => {
    const c = containerRef.current;
    if (!c) return;
    const fn = (e) => handleWheel(e);
    c.addEventListener('wheel', fn, { passive: false });
    return () => c.removeEventListener('wheel', fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- pointer position → image fraction ----
  function toFraction(clientX, clientY) {
    const rect = stageRef.current.getBoundingClientRect();
    return {
      fx: (clientX - rect.left) / rect.width,
      fy: (clientY - rect.top) / rect.height,
    };
  }

  const problem = polygonProblem(polyPoints);

  function finishPolygon() {
    if (problem) return; // keep drawing until the shape is valid
    const clamped = polyPoints.map((p) => ({
      x: Math.max(0, Math.min(p.x, 1)),
      y: Math.max(0, Math.min(p.y, 1)),
    }));
    onHighlightDrawn(clamped, page);
    setPolyPoints([]);
    setCursor(null);
  }

  function undoPoint() {
    setPolyPoints((pts) => pts.slice(0, -1));
  }

  // Cancel discards the draft and leaves drawing mode.
  function cancelPolygon() {
    setPolyPoints([]);
    setCursor(null);
    setMode('pan');
  }

  // Leaving Highlight mode (toolbar Pan, or from outside) drops the draft.
  useEffect(() => {
    if (mode !== 'highlight') {
      setPolyPoints([]);
      setCursor(null);
    }
  }, [mode]);

  // Keyboard: Enter finishes, Backspace / Ctrl+Z undoes, Esc cancels.
  const keyRef = useRef();
  keyRef.current = { mode, finishPolygon, undoPoint, cancelPolygon, count: polyPoints.length };
  useEffect(() => {
    function onKey(e) {
      const k = keyRef.current;
      if (k.mode !== 'highlight') return;
      const t = e.target;
      if (t.closest?.('input, textarea, select, [contenteditable="true"], .note-form, [role="dialog"]')) return;
      if (e.key === 'Escape') { e.preventDefault(); k.cancelPolygon(); }
      else if (e.key === 'Enter' && k.count > 0 && t.tagName !== 'BUTTON') { e.preventDefault(); k.finishPolygon(); }
      else if ((e.key === 'Backspace' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z')) && k.count > 0) {
        e.preventDefault(); k.undoPoint();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function handlePointerDown(e) {
    if (e.button !== 0) return;
    if (mode === 'highlight' && imgSrc) {
      // Click adds a vertex. Clicking near the first point closes the shape.
      const { fx, fy } = toFraction(e.clientX, e.clientY);
      // Snap distance in image fractions, scaled so it stays ~10 screen px at any zoom.
      const rect = stageRef.current.getBoundingClientRect();
      const snap = 10 / Math.max(rect.width, 1);
      if (polyPoints.length >= 3) {
        const first = polyPoints[0];
        const near = Math.hypot(first.x - fx, first.y - fy) < Math.max(snap, 0.004);
        if (near) { finishPolygon(); return; }
      }
      // Ignore a repeat click on the same spot (the clicks of a double-click).
      const last = polyPoints[polyPoints.length - 1];
      if (last && Math.hypot(last.x - fx, last.y - fy) < snap / 2) return;
      setPolyPoints((pts) => [...pts, { x: fx, y: fy }]);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      origin: { ...offset },
    };
  }

  function handlePointerMove(e) {
    if (mode === 'highlight' && polyPoints.length > 0) {
      const { fx, fy } = toFraction(e.clientX, e.clientY);
      setCursor({ x: fx, y: fy });
      return;
    }
    if (dragState.current) {
      const d = dragState.current;
      setOffset({
        x: d.origin.x + (e.clientX - d.startX),
        y: d.origin.y + (e.clientY - d.startY),
      });
    }
  }

  function handleDoubleClick(e) {
    if (mode === 'highlight' && polyPoints.length >= 3) {
      e.preventDefault();
      finishPolygon(); // does nothing until the shape is valid
    }
  }

  function handlePointerUp() {
    dragState.current = null;
  }

  const pageAnnotations = annotations.filter(
    (a) => (a.page ?? 1) === page
  );

  return (
    <div className="plan-viewer">
      <ZoomControls
        zoom={zoom}
        onZoomIn={() => {
          const c = containerRef.current;
          zoomAt(1.25, c.clientWidth / 2, c.clientHeight / 2);
        }}
        onZoomOut={() => {
          const c = containerRef.current;
          zoomAt(1 / 1.25, c.clientWidth / 2, c.clientHeight / 2);
        }}
        onReset={fitToView}
        mode={mode}
        onModeChange={setMode}
        page={page}
        pageCount={pageCount}
        onPageChange={setPage}
        extra={toolbarExtra}
        drawing={{
          count: polyPoints.length,
          canFinish: !problem,
          finishHint: problem,
          onUndo: undoPoint,
          onCancel: cancelPolygon,
          onFinish: finishPolygon,
        }}
      />

      <div className={`plan-viewer__body ${aside ? 'plan-viewer__body--aside' : ''}`}>
      <div className="plan-viewer__main">

      <div
        ref={containerRef}
        className={`plan-canvas plan-canvas--${mode}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={handleDoubleClick}
      >
        {loading && <div className="plan-status">Rendering plan…</div>}
        {loadError && <div className="plan-status plan-status--error">{loadError}</div>}

        {imgSrc && (
          <div
            ref={stageRef}
            className="plan-stage"
            style={{
              width: imgDims.w || 'auto',
              height: imgDims.h || 'auto',
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            }}
          >
            <img
              src={imgSrc}
              alt={plan.name}
              draggable={false}
              onLoad={(e) =>
                setImgDims({
                  w: e.target.naturalWidth,
                  h: e.target.naturalHeight,
                })
              }
            />
            <HighlightLayer
              annotations={pageAnnotations}
              displayWidth={imgDims.w * zoom}
              displayHeight={imgDims.h * zoom}
              draftPoints={polyPoints}
              cursor={cursor}
              selectedId={selectedId}
              onSelect={onSelectAnnotation}
              riskById={riskById}
            />
          </div>
        )}
      </div>

      {mode === 'highlight' ? (
        <p className={`draw-status ${problem && polyPoints.length >= 3 ? 'draw-status--warn' : ''}`} role="status" aria-live="polite">
          <strong>{polyPoints.length} point{polyPoints.length === 1 ? '' : 's'}</strong>
          {polyPoints.length < 3 && <span>Click to add a corner</span>}
          {polyPoints.length >= 3 && !problem && (
            <>
              <span>Click to add a corner</span>
              <span>Finish shape to log</span>
            </>
          )}
          {polyPoints.length >= 3 && problem && <span>{problem}</span>}
          <span className="draw-status__keys">
            Close: click the first point, double-click or Enter · Undo: Backspace · Cancel: Esc
          </span>
        </p>
      ) : (
        <p className="plan-hint">Drag to pan · scroll to zoom · switch to Highlight to mark an area.</p>
      )}
      </div>
      {aside}
      </div>
    </div>
  );
}
