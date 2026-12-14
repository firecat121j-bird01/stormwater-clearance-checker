export default function ZoomControls({
  zoom,
  onZoomIn,
  onZoomOut,
  onReset,
  mode,
  readOnly = false,
  onModeChange,
  page,
  pageCount,
  onPageChange,
  extra, // optional controls shown at the right end
  scaleLabel, // current drawing scale, e.g. "1:500"
  onScaleClick,
  drawing, // { count, canFinish, finishHint, onUndo, onCancel, onFinish } while highlighting
}) {
  return (
    <div className="zoom-controls">
      <div className="zoom-controls__group" role="group" aria-label="Zoom">
        <button className="zc-btn" onClick={onZoomOut} title="Zoom out">
          −
        </button>
        <span className="zc-readout">{Math.round(zoom * 100)}%</span>
        <button className="zc-btn" onClick={onZoomIn} title="Zoom in">
          +
        </button>
        <button className="zc-btn zc-btn--text" onClick={onReset} title="Fit to view">
          Fit
        </button>
      </div>

      {pageCount > 1 && (
        <div className="zoom-controls__group" role="group" aria-label="Page">
          <button
            className="zc-btn"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            title="Previous page"
          >
            ‹
          </button>
          <span className="zc-readout">
            {page}/{pageCount}
          </span>
          <button
            className="zc-btn"
            disabled={page >= pageCount}
            onClick={() => onPageChange(page + 1)}
            title="Next page"
          >
            ›
          </button>
        </div>
      )}

      <div className="zoom-controls__group" role="group" aria-label="Tool">
        <button
          className={`zc-btn zc-btn--text ${mode === 'pan' ? 'zc-btn--active' : ''}`}
          onClick={() => onModeChange('pan')}
        >
          ✋ Pan
        </button>
        {!readOnly && <button
          className={`zc-btn zc-btn--text ${
            mode === 'highlight' ? 'zc-btn--active' : ''
          }`}
          onClick={() => onModeChange('highlight')}
        >
          ▭ Highlight
        </button>}
        {!readOnly && <button
          className={`zc-btn zc-btn--text ${mode === 'measure' ? 'zc-btn--active' : ''}`}
          onClick={() => onModeChange(mode === 'measure' ? 'pan' : 'measure')}
          title="Measure a distance on the plan"
        >
          📏 Measure
        </button>}
      </div>

      {onScaleClick && (
        <div className="zoom-controls__group" role="group" aria-label="Scale">
          <button
            className={`zc-btn zc-btn--text ${scaleLabel ? '' : 'zc-btn--attention'}`}
            onClick={onScaleClick}
            title="Set the drawing scale for measuring"
          >
            {scaleLabel ? `Scale ${scaleLabel}` : 'Set scale'}
          </button>
        </div>
      )}
      {mode === 'highlight' && drawing && (
        <div className="zoom-controls__group zoom-controls__group--draw" role="group" aria-label="Drawing">
          <label className="draw-auto-toggle"><input type="checkbox" checked={drawing.autoFour} disabled={drawing.count>0} onChange={e=>drawing.onAutoFourChange(e.target.checked)}/> Auto 4 corners</label>
          <button
            className="zc-btn zc-btn--text"
            onClick={drawing.onUndo}
            disabled={drawing.count === 0}
            title="Remove the last point (Backspace)"
          >
            ↶ Undo
          </button>
          <button
            className="zc-btn zc-btn--text"
            onClick={drawing.onCancel}
            title="Discard this shape and go back to Pan (Esc)"
          >
            Cancel
          </button>
          <button
            className="zc-btn zc-btn--text zc-btn--finish"
            onClick={drawing.onFinish}
            disabled={!drawing.canFinish}
            title={drawing.canFinish ? 'Close the shape and log the section (Enter)' : drawing.finishHint}
          >
            Finish shape
          </button>
        </div>
      )}
      {extra && <div className="zoom-controls__extra">{extra}</div>}
    </div>
  );
}
