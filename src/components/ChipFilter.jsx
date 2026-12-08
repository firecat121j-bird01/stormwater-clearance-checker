// A row of toggle chips used by the results filters. `selected` is a Set;
// an empty set means everything passes.

export default function ChipFilter({ label, options, selected, onChange, counts }) {
  const toggle = (v) => {
    const next = new Set(selected);
    if (next.has(v)) next.delete(v); else next.add(v);
    onChange(next);
  };
  return (
    <div className="filter-row" role="group" aria-label={label}>
      <span className="filter-row__label">{label}</span>
      <button type="button" className={`chip ${selected.size === 0 ? 'chip--on' : ''}`}
        aria-pressed={selected.size === 0} onClick={() => onChange(new Set())}>
        All
      </button>
      {options.map((o) => (
        <button key={o.value} type="button"
          className={`chip ${selected.has(o.value) ? 'chip--on' : ''}`}
          aria-pressed={selected.has(o.value)}
          onClick={() => toggle(o.value)}>
          {o.label}{counts ? <span className="chip__count">{counts[o.value] ?? 0}</span> : null}
        </button>
      ))}
    </div>
  );
}

export const pass = (set, value) => set.size === 0 || set.has(value);
