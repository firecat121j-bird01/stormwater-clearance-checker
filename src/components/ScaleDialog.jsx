// Set the drawing scale for the current page: from the scale bar ratio
// ("1:500") or by calibrating against a distance the engineer knows.

import { useState } from 'react';
import { SHEETS, parseRatio, scaleFromRatio, scaleFromCalibration, pxDistance } from '../utils/planScale';

function sheetName(paperMm) {
  if (!paperMm) return null;
  const long = Math.max(paperMm.w, paperMm.h), short = Math.min(paperMm.w, paperMm.h);
  const hit = Object.entries(SHEETS).find(([, [l, s]]) => Math.abs(l - long) < 8 && Math.abs(s - short) < 8);
  return hit ? hit[0] : null;
}

export default function ScaleDialog({
  step, // 'choose' | 'distance' | 'picking'
  pageImg, page, pageCount, current, calibration,
  onSave, onClear, onCalibrate, onClose,
}) {
  const [ratioText, setRatioText] = useState(current?.ratio ? `1:${current.ratio}` : '1:');
  const [sheet, setSheet] = useState(current?.sheet ?? 'A1');
  const [metres, setMetres] = useState('');

  if (step === 'picking') return null; // the status bar guides the two clicks

  const ratio = parseRatio(ratioText);
  const isPdf = !!pageImg.paperMm;
  const detected = sheetName(pageImg.paperMm);
  const m = parseFloat(metres);
  const calOk = calibration && m > 0 && pxDistance(calibration.a, calibration.b, pageImg) > 5;

  return (
    <div className="scale-dialog" role="dialog" aria-label="Drawing scale">
      <div className="scale-dialog__head">
        <strong>Drawing scale{pageCount > 1 ? ` — page ${page}` : ''}</strong>
        <button type="button" className="scale-dialog__close" onClick={onClose} aria-label="Close">×</button>
      </div>

      {step === 'distance' ? (
        <form
          className="scale-dialog__body"
          onSubmit={(e) => {
            e.preventDefault();
            if (calOk) onSave(scaleFromCalibration(calibration.a, calibration.b, m, pageImg));
          }}
        >
          <label className="form-field">
            <span className="form-field__label">Real distance between the two points (m)</span>
            <input
              type="number" inputMode="decimal" min="0" step="any" autoFocus
              value={metres} placeholder="e.g. 20"
              onChange={(e) => setMetres(e.target.value)}
            />
          </label>
          <div className="scale-dialog__actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={onCalibrate}>Pick again</button>
            <button type="submit" className="btn btn--primary btn--sm" disabled={!calOk}>Use this scale</button>
          </div>
        </form>
      ) : (
        <div className="scale-dialog__body">
          {current && (
            <p className="scale-dialog__current">
              Current: <strong>{current.label}</strong>{' '}
              <button type="button" className="link-btn" onClick={onClear}>remove</button>
            </p>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const s = ratio && scaleFromRatio(ratio, pageImg, sheet);
              if (s) onSave(s);
            }}
          >
            <span className="form-field__label">From the drawing&apos;s scale</span>
            <div className="scale-dialog__row">
              <input
                className="scale-dialog__ratio"
                value={ratioText}
                onChange={(e) => setRatioText(e.target.value)}
                aria-label="Scale ratio, for example 1:500"
                placeholder="1:500"
              />
              {!isPdf && (
                <select value={sheet} onChange={(e) => setSheet(e.target.value)} aria-label="Sheet size">
                  {Object.keys(SHEETS).map((k) => <option key={k} value={k}>at {k}</option>)}
                </select>
              )}
              <button type="submit" className="btn btn--primary btn--sm" disabled={!ratio}>Use</button>
            </div>
            <span className="form-field__hint">
              {isPdf
                ? `Sheet size read from the PDF: ${Math.round(pageImg.paperMm.w)} × ${Math.round(pageImg.paperMm.h)} mm${detected ? ` (${detected})` : ''}. Use the scale printed for this sheet size.`
                : 'Images have no sheet size: pick the size the scale refers to (assumes the image is the whole sheet).'}
            </span>
          </form>

          <div className="scale-dialog__or"><span>or</span></div>

          <button type="button" className="btn btn--ghost btn--sm scale-dialog__cal" onClick={onCalibrate}>
            📏 Calibrate from a known distance
          </button>
          <span className="form-field__hint">
            Most reliable. BYDA plans are often not to scale — click two points a known distance
            apart (a dimensioned line, lot frontage, road width) and enter the distance.
          </span>
          <p className="scale-dialog__note">Saved in this browser for this plan page.</p>
        </div>
      )}
    </div>
  );
}
