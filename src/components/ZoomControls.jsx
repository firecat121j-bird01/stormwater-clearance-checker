export default function ZoomControls({
  zoom,
  onZoomIn,
  onZoomOut,
  onReset,
  mode,
  onModeChange,
  page,
  pageCount,
  onPageChange,
  extra, // optional controls shown at the right end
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
        <button
          className={`zc-btn zc-btn--text ${
            mode === 'highlight' ? 'zc-btn--active' : ''
          }`}
          onClick={() => onModeChange('highlight')}
        >
          ▭ Highlight
        </button>
      </div>
      {extra && <div className="zoom-controls__extra">{extra}</div>}
    </div>
  );
}
