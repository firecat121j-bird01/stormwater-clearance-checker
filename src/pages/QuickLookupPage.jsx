import { positionOptionsFor } from '../utils/authorityRules';
import { useState, useEffect, useRef } from 'react';
import AssetNoteForm from '../components/AssetNoteForm';
import ClearanceResults from '../components/ClearanceResults';
import { ownerOf } from '../data/assetOwners';

// Reference-only: no plan, annotation, database write or synthetic geometry.
export default function QuickLookupPage({ onBack }) {
  const [group, setGroup] = useState(null);
  const [editing, setEditing] = useState(true);
  // Form contents to restore after the owner is changed in the results.
  const [formSeed, setFormSeed] = useState(null);
  const [formVersion, setFormVersion] = useState(0);
  const [resultVersion, setResultVersion] = useState(0);
  const resultHeading = useRef(null);
  useEffect(() => {
    if (!editing && group) resultHeading.current?.focus();
  }, [editing, group]);
  const check = (fields) => {
    setGroup(fields);
    setResultVersion((v) => v + 1);
    setEditing(false);
  };
  const reset = () => {
    setGroup(null);
    setFormSeed(null);
    setFormVersion((v) => v + 1);
    setEditing(true);
  };
  // Position only counts where a rule depends on it (see positionOptionsFor).
  const incomplete = group?.existing?.some((e) =>
    e.orientation === 'unknown'
    || (positionOptionsFor(e.existing_key).length > 0
      && (!e.position || e.position === 'unspecified' || e.position === 'unknown')));
  const proposedOwner = group ? ownerOf(group.proposed_authority) : null;
  return (
    <div className="quick-lookup">
      <header className="review__bar">
        <button className="btn btn--ghost" type="button" onClick={onBack}>← Home</button>
        <h2 className="review__title">Quick clearance lookup</h2>
      </header>
      <p className="callout quick-lookup__notice">
        Preliminary reference only. Verify the current authority documents, asset ownership, location,
        work method and applicable conditions before relying on results. No surveyed geometry, clash
        check, compliance assessment or plan report is generated. Results are not saved.
      </p>
      <div hidden={!editing}>
        <AssetNoteForm key={formVersion} quickLookup initialAnnotation={formSeed} saving={false} onSave={check} onCancel={onBack} />
      </div>
      {!editing && group && (
        <section className="quick-lookup__results" aria-label="Reference results">
          <div className="quick-lookup__results-bar">
            <h2 ref={resultHeading} tabIndex={-1}>Reference results</h2>
            <div className="quick-lookup__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setEditing(true)}>Edit selection</button>
              <button type="button" className="btn btn--primary" onClick={reset}>New lookup</button>
            </div>
          </div>
          {incomplete && <p className="callout callout--warn" role="status">
            Interaction or position is unknown or unspecified. Some relationship-specific rules may not
            appear; establish the interaction and asset location and rerun the check before use.
          </p>}
          {proposedOwner && !proposedOwner.verified && <p className="callout callout--warn">
            Proposed asset owner is not verified in the dataset. Confirm the owner and its requirements.
          </p>}
          <p className="callout">
            The owner picked for each service decides which rules apply. Where that owner has no
            recorded rule, the SOCC general figure is the fallback and is labelled with its confidence.
            Change an owner in the table to recheck. Risk labels are reference-level only.
          </p>
          <ClearanceResults
            key={resultVersion}
            group={group}
            referenceOnly
            onOwnerChange={(i, owner) => {
              const next = {
                ...group,
                existing: group.existing.map((e, j) => (j === i ? { ...e, existing_authority: owner } : e)),
              };
              setGroup(next);
              // Keep "Edit selection" in step with the owner picked here.
              setFormSeed(next);
              setFormVersion((v) => v + 1);
            }}
          />
        </section>
      )}
    </div>
  );
}
