import { Fragment, useState } from 'react';
import { CLEARANCE_DATA } from '../data/clearanceData';
import { FEATURE_GROUP, DEFAULT_FOOTING_ANGLE, isFeatureKey, STRUCTURE_TYPES } from '../utils/featureRules';
import { assetsFor, ownersFor, ownerOf } from '../data/assetOwners';
import { positionOptionsFor } from '../utils/authorityRules';

import { proposalGroups, serviceGroups, isNewFeature } from '../data/serviceOptions';

// Keep a previously saved choice visible when editing an older plan.
function withSavedChoice(groups, key, owner) {
  if (!key || isNewFeature(key)) return groups;
  const current = groups.find(g => g.subtypes.some(s => s.key === key));
  if (current) {
    if (current.owners.includes(owner)) return groups;
    return groups.map(g => g === current ? { ...g, owners: [...g.owners, owner] } : g);
  }
  const legacy = [...CLEARANCE_DATA.taxonomy.existing, FEATURE_GROUP].find(g => g.subtypes.some(s => s.key === key));
  return legacy ? [...groups, { ...legacy, label: 'Saved asset', type: 'legacy_' + key, owners: [owner],
    subtypes: legacy.subtypes.filter(s => s.key === key) }] : groups;
}

const POSITIONS = [
  { value: 'unspecified', label: 'Not specified' },
  { value: 'above', label: 'Proposed passes above it' },
  { value: 'below', label: 'Proposed passes below it' },
  { value: 'beside', label: 'Beside it (same level)' },
  { value: 'unknown', label: 'Location unknown — not yet potholed' },
];

// Why the position question is asked for this service.
function positionHint(key) {
  const opts = positionOptionsFor(key);
  const parts = [];
  if (opts.includes('above')) parts.push('passing above it');
  if (opts.includes('below')) parts.push('passing below it');
  if (opts.includes('beside')) parts.push('running beside it');
  const pos = parts.length ? `Extra rules apply when ${parts.join(' or ')}.` : '';
  const unk = opts.includes('unknown') ? ' Choose "Location unknown" if it has not been potholed: stricter hold rules apply.' : '';
  return (pos + unk).trim();
}

function MmField({ label, value, onChange, placeholder, hint }) {
  return (
    <label className="form-field">
      <span className="form-field__label">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        min="0"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <span className="form-field__hint">{hint}</span>}
    </label>
  );
}

// Size inputs for a tree or a footing.
function FeatureFields({ row, onChange, proposedType }) {
  if (row.key === 'tree') {
    const t = row.tree ?? {};
    const set = (k, v) => onChange({ ...row, tree: { ...t, [k]: v } });
    return (
      <div className="feature-fields">
        <MmField label="Trunk diameter at 1.4 m (DBH, mm)" value={t.dbh_mm ?? ''} placeholder="e.g. 400"
          onChange={(v) => set('dbh_mm', v)} hint="Sets the tree protection zone (12 × DBH)." />
        <MmField label="Diameter above root buttress (mm)" value={t.drb_mm ?? ''} placeholder="e.g. 500"
          onChange={(v) => set('drb_mm', v)} hint="Sets the structural root zone." />
        <MmField label="Mature canopy radius (mm)" value={t.canopy_radius_mm ?? ''} placeholder="e.g. 4000"
          onChange={(v) => set('canopy_radius_mm', v)}
          hint="Sydney Water: pipes up to 300 mm must be at least half this from the tree." />
        {proposedType === 'gas' && (
          <label className="form-field">
            <span className="form-field__label">Gas main material</span>
            <select value={t.gas_material ?? ''} onChange={(e) => set('gas_material', e.target.value)}>
              <option value="">Not known (use steel, 1,500 mm)</option>
              <option value="steel">Steel (1,500 mm to tree centre)</option>
              <option value="plastic">Plastic (1,000 mm to tree centre)</option>
            </select>
            <span className="form-field__hint">Jemena: measured from the pipe side to the tree centre.</span>
          </label>
        )}
      </div>
    );
  }
  const f = row.foundation ?? {};
  const set = (k, v) => onChange({ ...row, foundation: { ...f, [k]: v } });
  return (
    <div className="feature-fields feature-fields--3">
      <label className="form-field">
        <span className="form-field__label">Structure type</span>
        <select value={f.structure_type ?? 'building'} onChange={(e) => set('structure_type', e.target.value)}>
          {STRUCTURE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <span className="form-field__hint">Selects the asset owner&apos;s structure clearance.</span>
      </label>
      {proposedType === 'gas' && (
        <label className="form-field">
          <span className="form-field__label">Gas main material</span>
          <select value={f.gas_material ?? ''} onChange={(e) => set('gas_material', e.target.value)}>
            <option value="">Not known (assume steel)</option>
            <option value="steel">Steel</option>
            <option value="plastic">Plastic</option>
          </select>
        </label>
      )}
      <MmField label="Footing width (mm)" value={f.width_mm ?? ''} placeholder="e.g. 600"
        onChange={(v) => set('width_mm', v)} />
      <MmField label="Underside depth (mm)" value={f.depth_mm ?? ''} placeholder="e.g. 800"
        onChange={(v) => set('depth_mm', v)} />
      <MmField label="Load-spread angle (°)" value={f.angle_deg ?? ''} placeholder={String(DEFAULT_FOOTING_ANGLE)}
        onChange={(v) => set('angle_deg', v)} hint="From horizontal. 45° default." />
    </div>
  );
}

function OwnerField({ group, value, onChange }) {
  return (
    <label className="form-field owner-field">
      <span className="form-field__label">Authority / asset owner</span>
      <select value={value ?? ''} disabled={!group} onChange={(e) => onChange(e.target.value)} required>
        <option value="" disabled>{group ? 'Select an authority…' : 'Pick a service first'}</option>
        {ownersFor(group).map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function ServiceFields({ groups, typeValue, subKey, onType, onSub, owner, onOwner, autoFocus }) {
  const group = groups.find((g) => g.type === typeValue);
  return (
    <div className="ts-pair">
      <label className="form-field">
        <span className="form-field__label">Service type</span>
        <select value={typeValue} autoFocus={autoFocus} onChange={(e) => onType(e.target.value)} required>
          <option value="" disabled>Select a service…</option>
          {groups.map((g) => (
            <option key={g.type} value={g.type}>{g.label}</option>
          ))}
        </select>
      </label>
      {!isNewFeature(typeValue) && <>
        <OwnerField group={group} value={owner} onChange={onOwner} />
        <label className="form-field">
          <span className="form-field__label">Asset</span>
          <select value={subKey} disabled={!owner} onChange={(e) => onSub(e.target.value)} required>
            <option value="" disabled>{owner ? 'Select an asset…' : 'Pick an authority first'}</option>
            {assetsFor(group, owner).map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </label>
      </>}
    </div>
  );
}

const emptyExisting = (quickLookup = false) => ({ type: '', key: '', owner: '', orientation: quickLookup ? '' : 'parallel', position: 'unspecified' });

// How a nearby service meets the proposed trench. Skewed crossings and
// connections were added because parallel / perpendicular alone could not
// describe them; "connects" only applies to existing drainage.
const ORIENTATIONS = [
  { value: 'parallel', label: '‖ Parallel (runs alongside)' },
  { value: 'perpendicular', label: '✛ Perpendicular (crosses)' },
  { value: 'skew', label: '∠ Skewed crossing' },
  { value: 'connection', label: '⤙ Connects into it', onlyFor: 'stormwater' },
];
const isCrossing = (o) => o === 'perpendicular' || o === 'skew';
// A horizontal separation can be measured for services alongside the trench
// and for trees / footings; crossings and connections have none.
const canMeasure = (r) => r.key && (isFeatureKey(r.key) || (!isCrossing(r.orientation) && r.orientation !== 'connection'));

function SeparationField({ row, onChange, onMeasure }) {
  const m = row.measured_h;
  const text = row.sepText ?? (m ? (m.mm / 1000).toFixed(2) : '');
  return (
    <div className="form-field sep-field">
      <span className="form-field__label">
        {isFeatureKey(row.key) ? 'Distance to the trench, on plan (m)' : 'Horizontal separation on plan (m)'}
        <span className="sep-field__opt"> — optional</span>
      </span>
      <div className="sep-field__row">
        <input
          type="number" inputMode="decimal" min="0" step="0.01"
          value={text}
          placeholder="e.g. 0.60"
          aria-label="Measured horizontal separation in metres"
          onChange={(e) => {
            const v = e.target.value;
            const n = parseFloat(v);
            onChange({
              ...row,
              sepText: v,
              measured_h: Number.isFinite(n) && n >= 0 ? { mm: Math.round(n * 1000), method: 'manual' } : null,
            });
          }}
        />
        {onMeasure && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onMeasure}>
            📏 Measure on plan
          </button>
        )}
      </div>
      <span className="form-field__hint">
        {m?.method === 'plan' ? `Measured on the plan (scale ${m.scale}). ` : ''}
        Distance between the drawn lines, checked against the required horizontal clearance.
        Plan measurements are approximate — confirm on site.
      </span>
    </div>
  );
}
const angleOk = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) && n > 0 && n < 90;
};

// Restore a saved section without changing its highlight or stored measurements.
const groupType = (groups, key, type) => groups.find(g=>g.type===type && g.subtypes.some(s=>s.key===key))?.type
  ?? groups.find(g=>g.subtypes.some(s=>s.key===key))?.type ?? '';
const savedOwner = value => ownerOf(value)?.id ?? 'unknown';
function restoredRow(e) {
  return {
    type:groupType(withSavedChoice(serviceGroups,e.existing_key,savedOwner(e.existing_authority)),e.existing_key,e.existing_type),
    savedKey:e.existing_key, savedOwner:savedOwner(e.existing_authority),
    key:e.existing_key??'',owner:savedOwner(e.existing_authority),
    orientation:e.orientation??'parallel',position:e.position??'unspecified',
    skew_angle_deg:e.skew_angle_deg??'',tree:e.tree?{...e.tree}:undefined,
    foundation:e.foundation?{...e.foundation}:undefined,
    measured_h:e.measured_h?{...e.measured_h}:null,
  };
}
function validService(groups,type,key,owner){
  const group=groups.find(g=>g.type===type);
  if (isNewFeature(type)) return key === type;
  return !!(group && ownersFor(group).some(o=>o.id===owner) && assetsFor(group,owner).some(s=>s.key===key));
}
export default function AssetNoteForm({ onSave, onCancel, saving, hidden, onRequestMeasure, quickLookup = false, initialAnnotation = null, error = null }) {
  const Group = quickLookup ? 'div' : Fragment;
  const groupProps = quickLookup ? { className: 'quick-lookup__group' } : {};
  const editing=!!initialAnnotation;
  const proposedGroups = withSavedChoice(proposalGroups, initialAnnotation?.proposed_key, savedOwner(initialAnnotation?.proposed_authority));
  const existingGroups = row => withSavedChoice(serviceGroups, row.savedKey, row.savedOwner);
  const [propType, setPropType] = useState(()=>editing?groupType(proposedGroups,initialAnnotation.proposed_key,initialAnnotation.proposed_type):'');
  const [propKey, setPropKey] = useState(()=>initialAnnotation?.proposed_key??'');
  const [propOwner, setPropOwner] = useState(()=>editing?savedOwner(initialAnnotation.proposed_authority):'');
  const [rows, setRows] = useState(()=>initialAnnotation?.existing?.length?initialAnnotation.existing.map(restoredRow):[emptyExisting(quickLookup)]);
  const [note, setNote] = useState(()=>initialAnnotation?.note??'');
  const clearMeasurements=()=>setRows(rs=>rs.map(row=>({...row,measured_h:null,sepText:''})));
  const changeProposedType = type => {
    setPropType(type);
    setPropKey(isNewFeature(type) ? type : '');
    setPropOwner('');
    if (isNewFeature(type) !== isNewFeature(propType)) {
      setRows(current => current.map(row => ({
        ...row, orientation: quickLookup ? '' : 'parallel', position: 'unspecified',
        measured_h: null, sepText: '',
      })));
    } else clearMeasurements();
  };
  const changeProposedOwner=o=>{setPropOwner(o);setPropKey('');clearMeasurements();};
  const changeProposedKey=k=>{if(k!==propKey)clearMeasurements();setPropKey(k);};

  const updateRow = (i, next) => {
    // A connection only makes sense into existing drainage.
    const fixed = next.orientation === 'connection' && next.key !== 'stormwater'
      ? { ...next, orientation: quickLookup ? '' : 'parallel' } : next;
    setRows(rs=>rs.map((old,idx)=>{
      if(idx!==i)return old;
      const changed=old.key!==fixed.key||old.type!==fixed.type||old.owner!==fixed.owner||old.orientation!==fixed.orientation||old.position!==fixed.position;
      return changed?{...fixed,measured_h:null,sepText:''}:fixed;
    }));
  };
  const addRow = () => setRows((rs) => [...rs, emptyExisting(quickLookup)]);
  const removeRow = (i) => setRows((rs) => rs.filter((_, idx) => idx !== i));

  const featureProposal = isNewFeature(propKey);
  const rowOk = r => validService(existingGroups(r),r.type,r.key,r.owner)
    && (featureProposal || (r.orientation && (r.orientation !== 'skew' || angleOk(r.skew_angle_deg))));
  const complete = validService(proposedGroups,propType,propKey,propOwner) && rows.length>0 && rows.every(rowOk);

  const handleSave = () =>
    onSave({
      proposed_type: propType,
      proposed_key: propKey,
      proposed_authority: featureProposal ? null : propOwner,
      note: note.trim() || null,
      existing: rows.map((r) => ({
        existing_type: r.type,
        existing_key: r.key,
        existing_authority: r.owner,
        // Trees and footings are point features beside the trench.
        orientation: featureProposal ? 'unspecified' : isFeatureKey(r.key) ? 'parallel' : r.orientation,
        // Position is only asked (and kept) where a rule depends on it.
        ...(isFeatureKey(r.key) ? {} : { position: (featureProposal || positionOptionsFor(r.key).length) ? r.position : 'unspecified' }),
        ...(!featureProposal && r.orientation === 'skew' && !isFeatureKey(r.key) ? { skew_angle_deg: parseFloat(r.skew_angle_deg) } : {}),
        ...(r.key === 'tree' ? { tree: r.tree ?? {} } : {}),
        ...(r.key === 'foundation' ? { foundation: r.foundation ?? {} } : {}),
        ...(canMeasure(r) && r.measured_h ? { measured_h: r.measured_h } : {}),
      })),
    });

  return (
    <div className={quickLookup ? "quick-lookup__form" : `note-form-backdrop ${hidden ? 'note-form-backdrop--hidden' : ''}`} onClick={quickLookup ? undefined : onCancel}>
      <div className={`note-form${quickLookup ? " note-form--inline" : ""}`} onClick={(e) => e.stopPropagation()} role={quickLookup ? "region" : "dialog"} aria-label={quickLookup ? "Quick clearance lookup form" : editing ? "Edit section" : "Asset note"}>
        <div className="note-form__head">
          <h3>{quickLookup ? 'Select assets' : editing ? 'Edit section' : 'Log the interaction'}</h3>
          <p>{quickLookup ? 'Choose the proposed and existing utility assets and their interaction. No drawing or account is required.' : editing ? 'Update the saved inputs and recheck clearances without redrawing the highlight.' : 'What are you installing, and what existing services are nearby?'}</p>
          {editing && !quickLookup && <p className="section-edit-hint">Changing the selected assets or interaction may clear related measurements and reset cross-section placements. Recheck these before exporting a report.</p>}
          {error && <p className="section-action-error" role="alert">{error}</p>}
        </div>

        <div className="note-form__body">
          <Group {...groupProps}>
          <div className="note-form__section-label">Proposed service or asset</div>
          <ServiceFields
            groups={proposedGroups}
            typeValue={propType}
            subKey={propKey}
            onType={changeProposedType}
            owner={propOwner}
            onOwner={changeProposedOwner}
            onSub={changeProposedKey}
            autoFocus
          />

          </Group>
          <Group {...groupProps}>
          <div className="note-form__section-label">Existing nearby services</div>
          <p className="cross-hint">
            Select the authority and asset for each nearby service. Confirm unverified requirements with the authority.
          </p>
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
              <ServiceFields
                groups={existingGroups(row)}
                typeValue={row.type}
                subKey={row.key}
                onType={(t) => updateRow(i, { ...row, type: t, key: '', owner: '' })}
                owner={row.owner}
                onOwner={(o) => updateRow(i, { ...row, owner: o, key: '' })}
                onSub={(k) => updateRow(i, { ...row, key: k })}
              />

              {isFeatureKey(row.key) && (
                <FeatureFields row={row} proposedType={propType} onChange={(next) => updateRow(i, next)} />
              )}

              {/* how it meets the proposed trench */}
              {!featureProposal && !isFeatureKey(row.key) && (<>
              <div className="orient-row">
                <span className="form-field__label">Interaction with the proposed trench</span>
                <div className="orient-toggle orient-toggle--wrap">
                  {(quickLookup ? [...ORIENTATIONS, { value: 'unknown', label: 'Other / unknown — review required' }] : ORIENTATIONS).filter((o) => !o.onlyFor || o.onlyFor === row.key).map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      className={`orient-btn ${row.orientation === o.value ? 'on' : ''}`}
                      onClick={() => updateRow(i, { ...row, orientation: o.value })}
                      aria-pressed={row.orientation === o.value}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>

              {row.orientation === 'skew' && (
                <label className="form-field skew-field">
                  <span className="form-field__label">Crossing angle to the trench (°)</span>
                  <input
                    type="number" inputMode="decimal" min="1" max="89"
                    value={row.skew_angle_deg ?? ''}
                    placeholder="e.g. 45"
                    onChange={(e) => updateRow(i, { ...row, skew_angle_deg: e.target.value })}
                  />
                  <span className="form-field__hint">90° would be perpendicular. Enter 1–89°.</span>
                </label>
              )}

              {isCrossing(row.orientation) && (
                <p className="cross-hint">
                  {quickLookup ? 'Crossing service — verify depth, diameter and actual geometry through a plan-based assessment.' : '✛ Crossing service — set its depth and diameter in the Section view tab after saving.'}
                </p>
              )}

              {row.orientation === 'connection' && (
                <p className="cross-hint">
                  ⤙ The proposed line joins this drain at a designed junction. Separation does
                  not apply at the junction; council approval is needed.
                </p>
              )}

              </>)}

              {!isFeatureKey(row.key) && (featureProposal || positionOptionsFor(row.key).length > 0) && (
                <label className="form-field position-field">
                  <span className="form-field__label">Position of the proposed asset relative to this service</span>
                  <select
                    value={row.position ?? 'unspecified'}
                    onChange={(e) => updateRow(i, { ...row, position: e.target.value })}
                  >
                    {POSITIONS.filter((p) => p.value === 'unspecified'
                      || featureProposal || p.value === row.position
                      || positionOptionsFor(row.key).includes(p.value)).map((p) => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                  {!featureProposal && <span className="form-field__hint">{positionHint(row.key)}</span>}
                </label>
              )}
              {canMeasure(row) && (
                <SeparationField
                  row={row}
                  onChange={(next) => updateRow(i, next)}
                  onMeasure={onRequestMeasure && (() => onRequestMeasure((m) => setRows((rs) => rs.map(
                    (r, idx) => (idx === i ? { ...r, measured_h: m, sepText: (m.mm / 1000).toFixed(2) } : r),
                  ))))}
                />
              )}
            </div>
          ))}

          <button type="button" className="btn btn--add" onClick={addRow}>
            + Add another nearby service
          </button>
          </Group>

          {!quickLookup && <label className="form-field">
            <span className="form-field__label">Note (optional)</span>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. BYDA plan ref DWG-102, offset scaled ~450mm"
            />
          </label>}
        </div>

        <div className="note-form__actions">
          <button className="btn btn--ghost" onClick={onCancel} disabled={saving} type="button">Cancel</button>
          <button
            className="btn btn--primary"
            type="button"
            disabled={!complete || saving}
            onClick={handleSave}
          >
            {saving ? 'Saving…' : quickLookup ? 'Check requirements' : editing ? 'Save changes & recheck' : 'Save & check clearances'}
          </button>
        </div>
      </div>
    </div>
  );
}
