import RiskBadge from './RiskBadge';
import { labelForKey } from '../utils/clearanceEngine';

function summarise(a) {
  const proposed = labelForKey(a.proposed_key);
  const n = (a.existing ?? []).length;
  if (n === 0) return proposed;
  if (n === 1) return `${proposed} near ${labelForKey(a.existing[0].existing_key)}`;
  return `${proposed} near ${n} services`;
}

export default function SavedNotesPanel({
  annotations,
  selectedId,
  onSelect,
  onDelete,
  onEdit,
  riskById,
  onStartHighlight, // optional: switches the plan to Highlight mode
  highlighting, // true while Highlight mode is on
}) {
  return (
    <div className="notes-panel">
      <h4 className="notes-panel__title">
        Sections <span>({annotations.length})</span>
      </h4>
      {annotations.length === 0 && (
        <p className="notes-panel__empty">No interactions yet.</p>
      )}
      {onStartHighlight && (
        highlighting ? (
          <p className="notes-panel__drawing">
            Click around the interaction area on the plan, then finish the shape.
          </p>
        ) : (
          <button
            type="button"
            className={`btn ${annotations.length === 0 ? 'btn--ink' : 'btn--ghost'} notes-panel__start`}
            onClick={onStartHighlight}
          >
            {annotations.length === 0 ? 'Start highlight' : '+ New highlight'}
          </button>
        )
      )}
      <ul>
        {annotations.map((a, i) => (
          <li
            key={a.id}
            className={`notes-panel__item ${
              selectedId === a.id ? 'notes-panel__item--active' : ''
            }`}
          >
            <button className="notes-panel__main" onClick={() => onSelect(a)}>
              <span className="notes-panel__index">{i + 1}</span>
              <span className="notes-panel__text">
                {summarise(a)}
                {(a.page ?? 1) > 1 && (
                  <em className="notes-panel__page"> · p.{a.page}</em>
                )}
              </span>
              <RiskBadge level={riskById?.[a.id]} compact />
            </button>
            {onEdit && <button type="button" className="notes-panel__edit"
              onClick={()=>onEdit(a)} title={`Edit section ${i+1}`} aria-label={`Edit section ${i+1}`}>Edit</button>}
            {onDelete && <button type="button"
              className="notes-panel__delete"
              onClick={() => onDelete(a)}
              title={`Delete section ${i+1}`}
              aria-label={`Delete section ${i+1}`}
            >
              ×
            </button>}
          </li>
        ))}
      </ul>
    </div>
  );
}
