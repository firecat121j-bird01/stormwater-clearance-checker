// Renders the plan (image directly; PDFs via pdf.js to a canvas image),
// provides wheel/button zoom + drag pan, and drag-to-draw highlights.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import HighlightLayer from './HighlightLayer';
import ZoomControls from './ZoomControls';
import ScaleDialog from './ScaleDialog';
import { getPageImage } from '../utils/planPages';
import { loadScale, saveScale, metresBetween, fmtMetres } from '../utils/planScale';
import { assessPair } from '../utils/clearanceEngine';

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 12;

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
  readOnly = false,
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
  pendingPoints, // optional: highlight awaiting the note form (shown dashed)
  measureRequest, // optional: { onResult({mm,a,b,page,scale}), onCancel } — pick 2 points for the form
  focusRequest, // optional: { annotation } — go to its page and zoom to it (new object each time)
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
  const [autoFour, setAutoFour] = useState(true);

  // ---- scale & measuring ----
  const [pageImg, setPageImg] = useState(null); // { width, height, paperMm }
  const [scale, setScaleState] = useState(null);
  // Points being picked: purpose 'measure' (toolbar tool), 'calibrate'
  // (scale from a known distance) or 'form' (separation for the note form).
  const [pick, setPick] = useState(null);
  const [measureResult, setMeasureResult] = useState(null); // last toolbar measurement
  // Scale dialog: null | { step: 'choose' | 'distance', a?, b?, then?: 'measure' | 'form' }
  const [scaleDialog, setScaleDialog] = useState(null);
  const pendingFocus = useRef(null);

  useEffect(() => {
    setScaleState(loadScale(plan.id, page));
    setMeasureResult(null);
  }, [plan.id, page]);

  function setScale(next) {
    saveScale(plan.id, page, next);
    setScaleState(next);
  }

  // Start picking for whatever asked for the scale, once one exists.
  function continueAfterScale(then) {
    if (then === 'form' && measureRequest) setPick({ purpose: 'form', points: [] });
    if (then === 'measure') setPick({ purpose: 'measure', points: [] });
  }

  // The note form asked for a measurement.
  useEffect(() => {
    if (!measureRequest) {
      setPick((p) => (p?.purpose === 'form' ? null : p));
      return;
    }
    if (scale) setPick({ purpose: 'form', points: [] });
    else setScaleDialog({ step: 'choose', then: 'form' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measureRequest]);

  // Measure tool on/off.
  useEffect(() => {
    if (mode === 'measure') {
      if (scale) setPick({ purpose: 'measure', points: [] });
      else setScaleDialog({ step: 'choose', then: 'measure' });
    } else {
      setPick((p) => (p?.purpose === 'measure' ? null : p));
      setMeasureResult(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  function cancelPick() {
    const purpose = pick?.purpose;
    setPick(null);
    setCursor(null);
    if (purpose === 'form') measureRequest?.onCancel?.();
    if (purpose === 'calibrate') setScaleDialog({ step: 'choose', then: scaleDialog?.then });
    if (purpose === 'measure') { setMeasureResult(null); setMode('pan'); }
  }

  function addPickPoint(pt) {
    const pts = [...pick.points, pt];
    if (pick.purpose === 'measure' && pts.length === 1) setMeasureResult(null);
    if (pts.length < 2) { setPick({ ...pick, points: pts }); return; }
    const [a, b] = pts;
    setCursor(null);
    if (pick.purpose === 'measure') {
      setMeasureResult({ a, b, m: metresBetween(a, b, pageImg, scale) });
      setPick({ purpose: 'measure', points: [] });
    } else if (pick.purpose === 'calibrate') {
      setPick(null);
      setScaleDialog({ step: 'distance', a, b, then: scaleDialog?.then });
    } else if (pick.purpose === 'form') {
      const m = metresBetween(a, b, pageImg, scale);
      setPick(null);
      measureRequest?.onResult?.({
        mm: Math.round(m * 1000), a, b, page, scale: scale.label, method: 'plan',
      });
    }
  }

  // Esc cancels picking (works whatever the drawing mode).
  const pickKeyRef = useRef();
  pickKeyRef.current = { pick, cancelPick };
  useEffect(() => {
    function onKey(e) {
      if (e.key !== 'Escape' || !pickKeyRef.current.pick) return;
      if (e.target.closest?.('input, textarea, select, [role="dialog"]')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      pickKeyRef.current.cancelPick();
    }
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  // Text for each dimension line, positioned at its midpoint.
  const measureLabelsFor = (list) => list.map((m) => ({
    status: m.status,
    mid: { x: (m.a.x + m.b.x) / 2, y: (m.a.y + m.b.y) / 2 },
    text: m.text ?? (pageImg && scale ? fmtMetres(metresBetween(m.a, m.b, pageImg, scale)) : ''),
  })).filter((l) => l.text);

  // Dimension lines of the selected section's saved measurements on this page.
  const savedMeasures = useMemo(() => {
    const a = annotations.find((x) => x.id === selectedId);
    if (!a) return [];
    return (a.existing ?? []).flatMap((e) => {
      const m = e.measured_h;
      if (!m?.a || !m?.b || (m.page ?? a.page ?? 1) !== page) return [];
      const st = assessPair(a.proposed_key, e, { proposedOwner: a.proposed_authority }).measured?.status;
      return [{ a: m.a, b: m.b, status: st, text: fmtMetres(m.mm / 1000) }];
    });
  }, [annotations, selectedId, page]);

  // ---- load plan (image or PDF page) ----
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    getPageImage(plan, page)
      .then((img) => {
        if (cancelled) return;
        setImgSrc(img.dataUrl);
        setPageImg(img);
        setPageCount(img.pageCount);
        onImageReady?.(img.dataUrl);
      })
      .catch((e) => { if (!cancelled) setLoadError(`Could not load plan: ${e.message ?? e}`); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // Zoom so one highlight (plus some surroundings) fills the view.
  const zoomToAnnotation = useCallback((a) => {
    const c = containerRef.current;
    const pts = a.points?.length ? a.points : a.rect
      ? [{ x: a.rect.x, y: a.rect.y }, { x: a.rect.x + a.rect.w, y: a.rect.y + a.rect.h }] : [];
    if (!c || !imgDims.w || !pts.length) return;
    const xs = pts.map((p) => p.x * imgDims.w), ys = pts.map((p) => p.y * imgDims.h);
    const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
    const z = Math.min(Math.max(
      Math.min(c.clientWidth / (bw * 3 + 40), c.clientHeight / (bh * 3 + 40)), MIN_ZOOM), 4);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    zoomRef.current = z;
    setZoom(z);
    setOffset({ x: c.clientWidth / 2 - cx * z, y: c.clientHeight / 2 - cy * z });
  }, [imgDims]);

  useEffect(() => {
    fitToView();
    if (pendingFocus.current && (pendingFocus.current.page ?? 1) === page) {
      zoomToAnnotation(pendingFocus.current);
      pendingFocus.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitToView]);

  useEffect(() => {
    if (!focusRequest?.annotation) return;
    const a = focusRequest.annotation;
    if ((a.page ?? 1) !== page) { pendingFocus.current = a; setPage(a.page ?? 1); }
    else zoomToAnnotation(a);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest]);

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

  function completePolygon(points) {
    if (readOnly || pendingPoints?.length || polygonProblem(points)) return;
    const clamped = points.map(p=>({x:Math.max(0,Math.min(p.x,1)),y:Math.max(0,Math.min(p.y,1))}));
    setPolyPoints([]);
    setCursor(null);
    onHighlightDrawn(clamped,page);
  }
  function finishPolygon() {
    if (autoFour && polyPoints.length !== 4) return;
    completePolygon(polyPoints);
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
    if (pick && imgSrc) {
      const { fx, fy } = toFraction(e.clientX, e.clientY);
      addPickPoint({ x: fx, y: fy });
      return;
    }
    if (!readOnly && mode === 'highlight' && imgSrc) {
      if (loading || pendingPoints?.length || !stageRef.current || !imgDims.w) return;
      const {fx,fy}=toFraction(e.clientX,e.clientY);
      if(fx<0||fx>1||fy<0||fy>1)return;
      const rect=stageRef.current.getBoundingClientRect();
      const distance=p=>Math.hypot((p.x-fx)*rect.width,(p.y-fy)*rect.height);
      if(!autoFour && polyPoints.length>=3 && distance(polyPoints[0])<10){finishPolygon();return;}
      if(polyPoints.some(p=>distance(p)<5))return;
      if(autoFour && polyPoints.length>=4)return;
      const next=[...polyPoints,{x:fx,y:fy}];
      if(autoFour && next.length===4 && !polygonProblem(next))completePolygon(next);
      else setPolyPoints(next);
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
    if (pick && pick.points.length === 1) {
      const { fx, fy } = toFraction(e.clientX, e.clientY);
      setCursor({ x: fx, y: fy });
      return;
    }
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
    if (!autoFour && mode === 'highlight' && polyPoints.length >= 3) {
      e.preventDefault();
      finishPolygon(); // does nothing until the shape is valid
    }
  }

  function handlePointerUp() {
    dragState.current = null;
  }

  const liveMeasures = [
    ...savedMeasures,
    ...(measureResult ? [{ a: measureResult.a, b: measureResult.b, status: 'tool' }] : []),
    ...(pick && pick.purpose !== 'calibrate' && pick.points.length === 1 && cursor
      ? [{ a: pick.points[0], b: cursor, status: 'draft' }] : []),
    ...(pick?.purpose === 'calibrate' && pick.points.length === 1 && cursor
      ? [{ a: pick.points[0], b: cursor, status: 'draft', text: ' ' }] : []),
  ];
  const measureLabels = measureLabelsFor(liveMeasures).filter((l) => l.text.trim());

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
        readOnly={readOnly}
        mode={mode}
        onModeChange={setMode}
        page={page}
        pageCount={pageCount}
        onPageChange={(next)=>{setPolyPoints([]);setCursor(null);setPage(next);}}
        extra={toolbarExtra}
        scaleLabel={scale?.label}
        onScaleClick={readOnly ? undefined : () => setScaleDialog(scaleDialog ? null : { step: 'choose' })}
        drawing={pick ? null : {
          count: polyPoints.length,
          autoFour,
          onAutoFourChange: enabled=>{setPolyPoints([]);setCursor(null);setAutoFour(enabled);},
          canFinish: !problem && (!autoFour || polyPoints.length===4),
          finishHint: autoFour && polyPoints.length<4?'Place four corners':problem,
          onUndo: undoPoint,
          onCancel: cancelPolygon,
          onFinish: finishPolygon,
        }}
      />

      {scaleDialog && pageImg && (
        <ScaleDialog
          step={scaleDialog.step}
          pageImg={pageImg}
          page={page}
          pageCount={pageCount}
          current={scale}
          calibration={scaleDialog.step === 'distance' ? { a: scaleDialog.a, b: scaleDialog.b } : null}
          onSave={(next) => {
            setScale(next);
            const then = scaleDialog.then;
            setScaleDialog(null);
            continueAfterScale(then);
          }}
          onClear={() => setScale(null)}
          onCalibrate={() => {
            setScaleDialog((d) => ({ ...d, step: 'picking' }));
            setPick({ purpose: 'calibrate', points: [] });
          }}
          onClose={() => {
            const then = scaleDialog.then;
            setScaleDialog(null);
            if (then === 'form' && !scale) measureRequest?.onCancel?.();
            if (then === 'measure' && !scale) setMode('pan');
          }}
        />
      )}

      <div className={`plan-viewer__body ${aside ? 'plan-viewer__body--aside' : ''}`}>
      <div className="plan-viewer__main">

      <div
        ref={containerRef}
        className={`plan-canvas plan-canvas--${pick ? 'highlight' : mode}`}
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
              pendingPoints={pendingPoints}
              interactive={mode==='pan'&&!pick&&!pendingPoints?.length}
              measures={liveMeasures}
              pickPoints={pick?.points}
              cursor={cursor}
              selectedId={selectedId}
              onSelect={onSelectAnnotation}
              riskById={riskById}
            />
          </div>
        )}

        {/* Measurement values as HTML so the text stays sharp and upright at any zoom. */}
        {imgSrc && measureLabels.map((l, i) => (
          <div
            key={i}
            className={`measure-label measure-label--${l.status ?? 'none'}`}
            style={{
              left: offset.x + l.mid.x * imgDims.w * zoom,
              top: offset.y + l.mid.y * imgDims.h * zoom,
            }}
          >
            {l.text}
          </div>
        ))}
      </div>

      {pick ? (
        <p className="draw-status draw-status--measure" role="status" aria-live="polite">
          <strong>
            {pick.purpose === 'calibrate' ? 'Set scale' : pick.purpose === 'form' ? 'Measure separation' : 'Measure'}
          </strong>
          <span>
            {pick.purpose === 'calibrate'
              ? (pick.points.length ? 'Click the second end of the known distance' : 'Click one end of a distance you know (e.g. a dimensioned line, lot frontage)')
              : pick.purpose === 'form'
                ? (pick.points.length ? 'Click the existing service, square to the proposed line' : 'Click the proposed service line')
                : (pick.points.length ? 'Click the second point' : measureResult ? `Last: ${fmtMetres(measureResult.m)} · click to measure again` : 'Click the first point')}
          </span>
          {scale && pick.purpose !== 'calibrate' && <span>Scale {scale.label}</span>}
          <span className="draw-status__keys">
            Cancel: Esc
            {pick.purpose !== 'calibrate' && (
              <> · <button type="button" className="link-btn" onClick={() => setScaleDialog({ step: 'choose', then: pick.purpose === 'form' ? 'form' : 'measure' })}>change scale</button></>
            )}
          </span>
        </p>
      ) : mode === 'highlight' ? (
        <p className={`draw-status ${problem && polyPoints.length >= 3 ? 'draw-status--warn' : ''}`} role="status" aria-live="polite">
          <strong>{autoFour?`${polyPoints.length}/4 corners`:`${polyPoints.length} points`}</strong>
          <span>{polyPoints.length>=3 && problem?problem:autoFour?'Click four corners in order — the asset form opens automatically':'Click corners, then Finish shape or click the first point'}</span>
          <span className="draw-status__keys">Undo: Backspace · Cancel: Esc</span>
        </p>
      ) : (
        <p className="plan-hint">
          Drag to pan · scroll to zoom · switch to Highlight to mark an area · Measure for distances
          {scale ? ` (scale ${scale.label})` : ' (set the scale first)'}.
        </p>
      )}
      </div>
      {aside}
      </div>
    </div>
  );
}
