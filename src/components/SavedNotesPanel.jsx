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
  riskById,
}) {
  return (
    <div className="notes-panel">
      <h4 className="notes-panel__title">
        Sections <span>({annotations.length})</span>
      </h4>
      {annotations.length === 0 && (
        <p className="notes-panel__empty">
          Nothing logged on this plan yet. Draw a highlighted section to add the
          first one.
        </p>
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
            <button
              className="notes-panel__delete"
              onClick={() => onDelete(a)}
              title="Delete note"
              aria-label="Delete note"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
