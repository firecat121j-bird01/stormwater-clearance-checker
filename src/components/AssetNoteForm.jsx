// Pop-up form for a freshly drawn highlight.
//
// PROPOSED service: Electrical, Gas, Water or Telecommunications with the exact
// Revised_Excel asset labels. EXISTING nearby services: a repeatable list; for
// each one the user also chooses ORIENTATION — parallel (runs along the trench)
// or perpendicular (crosses it). A perpendicular/crossing service is a point in
// the section, so it also needs its DEPTH and DIAMETER. No work-method question
// here — excavation guidance appears afterwards on its own tab.

import { useState } from 'react';
import { CLEARANCE_DATA } from '../data/clearanceData';

const { taxonomy } = CLEARANCE_DATA;

function TypeSubtype({ groups, typeValue, subKey, onType, onSub, typeLabel, subLabel, autoFocus }) {
  const group = groups.find((g) => g.type === typeValue);
  return (
    <div className="ts-pair">
      <label className="form-field">
        <span className="form-field__label">{typeLabel}</span>
        <select value={typeValue} autoFocus={autoFocus} onChange={(e) => onType(e.target.value)} required>
          <option value="" disabled>Select a service…</option>
          {groups.map((g) => (
            <option key={g.type} value={g.type}>{g.label}</option>
          ))}
        </select>
      </label>
      <label className="form-field">
        <span className="form-field__label">{subLabel}</span>
        <select value={subKey} disabled={!typeValue} onChange={(e) => onSub(e.target.value)} required>
          <option value="" disabled>{typeValue ? 'Select an asset…' : 'Pick a service first'}</option>
          {(group?.subtypes ?? []).map((s) => (
            <option key={s.key} value={s.key}>{s.label}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

const emptyExisting = () => ({ type: '', key: '', orientation: 'parallel' });

export default function AssetNoteForm({ onSave, onCancel, saving }) {
  const [propType, setPropType] = useState('');
  const [propKey, setPropKey] = useState('');
  const [rows, setRows] = useState([emptyExisting()]);
  const [note, setNote] = useState('');

  const updateRow = (i, next) => setRows((rs) => rs.map((r, idx) => (idx === i ? next : r)));
  const addRow = () => setRows((rs) => [...rs, emptyExisting()]);
  const removeRow = (i) => setRows((rs) => rs.filter((_, idx) => idx !== i));

  const rowOk = (r) => r.key && r.orientation;
  const complete = propKey && rows.length && rows.every(rowOk);

  const handleSave = () =>
    onSave({
      proposed_type: propType,
      proposed_key: propKey,
      note: note.trim() || null,
      existing: rows.map((r) => ({
        existing_type: r.type,
        existing_key: r.key,
        orientation: r.orientation,
      })),
    });

  return (
    <div className="note-form-backdrop" onClick={onCancel}>
      <div className="note-form" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Asset note">
        <div className="note-form__head">
          <h3>Log the interaction</h3>
          <p>What are you installing, and what existing services are nearby?</p>
        </div>

        <div className="note-form__body">
          <div className="note-form__section-label">Proposed service (being installed)</div>
          <TypeSubtype
            groups={taxonomy.proposed}
            typeValue={propType}
            subKey={propKey}
            onType={(t) => { setPropType(t); setPropKey(''); }}
            onSub={setPropKey}
            typeLabel="Service type"
            subLabel="Asset"
            autoFocus
          />

          <div className="note-form__section-label">Existing nearby services</div>
          {rows.map((row, i) => (
            <div className="existing-service" key={i}>
              <div className="existing-service__head">
                <span className="existing-service__title">Nearby service {i + 1}</span>
                {rows.length > 1 && (
                  <button
                    type="button"
                    className="existing-service__remove"
                    onClick={() => removeRow(i)}
                    aria-label={`Remove nearby service ${i + 1}`}
                  >
                    Remove
                  </button>
                )}
              </div>
              <TypeSubtype
                groups={taxonomy.existing}
                typeValue={row.type}
                subKey={row.key}
                onType={(t) => updateRow(i, { ...row, type: t, key: '' })}
                onSub={(k) => updateRow(i, { ...row, key: k })}
                typeLabel="Service type"
                subLabel="Asset"
              />

              {/* orientation: parallel vs perpendicular (crossing) */}
              <div className="orient-row">
                <span className="form-field__label">Orientation to the proposed trench</span>
                <div className="orient-toggle">
                  <button
                    type="button"
                    className={`orient-btn ${row.orientation === 'parallel' ? 'on' : ''}`}
                    onClick={() => updateRow(i, { ...row, orientation: 'parallel' })}
                  >
                    ‖ Parallel (runs alongside)
                  </button>
                  <button
                    type="button"
                    className={`orient-btn ${row.orientation === 'perpendicular' ? 'on' : ''}`}
                    onClick={() => updateRow(i, { ...row, orientation: 'perpendicular' })}
                  >
                    ✛ Perpendicular (crosses)
                  </button>
                </div>
              </div>

              {row.orientation === 'perpendicular' && (
                <p className="cross-hint">
                  ✛ Crossing service — set its depth and diameter in the Section view tab
                  after saving.
                </p>
              )}
            </div>
          ))}

          <button type="button" className="btn btn--add" onClick={addRow}>
            + Add another nearby service
          </button>

          <label className="form-field">
            <span className="form-field__label">Note (optional)</span>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. BYDA plan ref DWG-102, offset scaled ~450mm"
            />
          </label>
        </div>

        <div className="note-form__actions">
          <button className="btn btn--ghost" onClick={onCancel} type="button">Cancel</button>
          <button
            className="btn btn--primary"
            type="button"
            disabled={!complete || saving}
            onClick={handleSave}
          >
            {saving ? 'Saving…' : 'Save & check clearances'}
          </button>
        </div>
      </div>
    </div>
  );
}
