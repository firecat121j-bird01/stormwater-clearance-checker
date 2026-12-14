// Panel docked beside the plan: the sections logged on it (with a Start
// highlight action), a short summary of the selected section's results, and
// the report download, which stays disabled until a section is logged.
// The full results (tabs, filters, section view) sit below the plan.

import SavedNotesPanel from './SavedNotesPanel';
import RiskBadge from './RiskBadge';
import HighlightCloseUp from './HighlightCloseUp';
import { labelForKey, assessSection } from '../utils/clearanceEngine';
import { ownerName } from '../data/assetOwners';

const fmt = (v) => (v === 'TBN' ? 'TBN' : v == null ? '—' : `${v} mm`);

function MeasuredChip({ m }) {
  if (!m || m.status === 'na' || m.status === 'no_requirement') return null;
  return (
    <span className={`measured-chip measured-chip--${m.status}`}
      title={`Measured on plan ${(m.mm / 1000).toFixed(2)} m · required ${(m.required / 1000).toFixed(2)} m`}>
      {m.status === 'ok' ? '✓' : '✗'} {(m.mm / 1000).toFixed(2)} m measured
    </span>
  );
}

function ResultsSummary({ plan, selected, number, sectionAssets, onShowFull, onFocus }) {
  if (!selected) {
    return <p className="side-panel__muted">Select a section to view its requirements.</p>;
  }
  const { pairs, worst } = assessSection(selected, sectionAssets);
  return (
    <div className="side-results">
      <HighlightCloseUp plan={plan} annotation={selected} number={number} onClick={() => onFocus?.(selected)} />
      <div className="side-results__head">
        <span>
          <strong>{labelForKey(selected.proposed_key)}</strong>
          {selected.proposed_authority && <> · {ownerName(selected.proposed_authority)}</>}
        </span>
        <RiskBadge level={worst} compact />
      </div>
      <ul className="side-results__list">
        {pairs.map((p, i) => (
          <li key={i}>
            <span className="side-results__name">
              {labelForKey(p.key)}
              {p.owner && <em> · {p.owner.name}</em>}
            </span>
            <span className="side-results__vals">
              {p.governing.status === 'connection'
                ? 'Junction'
                : <>H {fmt(p.governing.h)} · V {fmt(p.governing.v)}</>}
              <RiskBadge level={p.risk.level} compact />
            </span>
            <MeasuredChip m={p.measured} />
          </li>
        ))}
      </ul>
      <button type="button" className="link-btn side-results__more" onClick={onShowFull}>
        Full results, excavation guide &amp; section view ↓
      </button>
    </div>
  );
}

export default function PlanSidePanel({
  annotations, selected, onSelect, onDelete, onEdit, riskById, sectionAssets,
  onStartHighlight, highlighting, onDownload, exporting, onShowFull, plan, onFocus,
}) {
  const canDownload = annotations.length > 0 && !exporting;
  return (
    <aside className="side-panel" aria-label="Sections and results">
      <SavedNotesPanel
        annotations={annotations}
        selectedId={selected?.id}
        onSelect={onSelect}
        onDelete={onDelete}
        onEdit={onEdit}
        riskById={riskById}
        onStartHighlight={onStartHighlight}
        highlighting={highlighting}
      />

      <div className="side-panel__section">
        <h4 className="notes-panel__title">Clearance results</h4>
        <ResultsSummary
          plan={plan}
          selected={selected}
          number={selected ? annotations.findIndex((a) => a.id === selected.id) + 1 : 0}
          sectionAssets={sectionAssets}
          onShowFull={onShowFull}
          onFocus={onFocus}
        />
      </div>

      <div className="side-panel__report">
        <button
          type="button"
          className="btn btn--primary btn--download"
          onClick={onDownload}
          disabled={!canDownload}
          title={annotations.length ? 'Download a PDF report of all sections' : 'Log a section first'}
        >
          {exporting ? 'Generating PDF…' : '⬇ Download report'}
        </button>
        <p className="notes-col__hint">
          {annotations.length
            ? (annotations.length === 1
              ? 'Includes the 1 section and its cross-section diagram.'
              : `Includes all ${annotations.length} sections with cross-section diagrams.`)
            : 'Available after logging a section.'}
        </p>
      </div>
    </aside>
  );
}
