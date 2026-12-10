// "Your plans" on the home page: search by file name, sort, and an Open and a
// More button on each plan. Plans that share a file name (uploaded before
// duplicate names were blocked) are numbered so they can be told apart.

import { useMemo, useState } from 'react';

const PAGE = 10;

const SORTS = [
  { value: 'recent', label: 'Sort: recent' },
  { value: 'oldest', label: 'Sort: oldest' },
  { value: 'name', label: 'Sort: name A–Z' },
];

const key = (name) => name.trim().toLowerCase();
const fmtDate = (iso) => new Date(iso).toLocaleDateString();

export default function PlanList({ plans, onOpen, onDelete, highlightId }) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('recent');
  const [moreId, setMoreId] = useState(null);
  const [limit, setLimit] = useState(PAGE);
  const [confirmId, setConfirmId] = useState(null);

  // Plan 01, 02 … for plans that share a file name (oldest first).
  const copyInfo = useMemo(() => {
    const groups = new Map();
    for (const p of [...plans].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))) {
      const k = key(p.name);
      groups.set(k, [...(groups.get(k) ?? []), p.id]);
    }
    const info = {};
    for (const ids of groups.values()) {
      ids.forEach((id, i) => { info[id] = { n: i + 1, of: ids.length }; });
    }
    return info;
  }, [plans]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = plans.filter((p) => !q || p.name.toLowerCase().includes(q));
    const by = {
      recent: (a, b) => new Date(b.created_at) - new Date(a.created_at),
      oldest: (a, b) => new Date(a.created_at) - new Date(b.created_at),
      name: (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }) || new Date(a.created_at) - new Date(b.created_at),
    }[sort];
    return list.sort(by);
  }, [plans, query, sort]);

  const nextSort = () => setSort(SORTS[(SORTS.findIndex((s) => s.value === sort) + 1) % SORTS.length].value);

  return (
    <section className="plan-list">
      <h2>Your plans <span className="plan-list__count">{plans.length}</span></h2>
      <div className="plan-list__tools">
        <input
          type="search"
          className="plan-list__search"
          placeholder="Search plans by file name…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }}
          aria-label="Search plans by file name"
        />
        <button type="button" className="btn btn--ghost plan-list__sort" onClick={nextSort}
          title="Change the order">
          {SORTS.find((s) => s.value === sort).label}
        </button>
      </div>

      {shown.length === 0 && (
        <p className="plan-list__empty">No plans match &quot;{query}&quot;.</p>
      )}

      <ul>
        {shown.slice(0, limit).map((p) => {
          const copy = copyInfo[p.id];
          const open = moreId === p.id;
          return (
            <li key={p.id} className={`plan-row ${p.id === highlightId ? 'plan-row--new' : ''}`}>
              <div className="plan-row__main">
                <span className="plan-list__glyph">
                  {p.file_type === 'application/pdf' ? 'PDF' : 'IMG'}
                </span>
                <div className="plan-row__text">
                  <span className="plan-list__name">{p.name}</span>
                  <span className="plan-row__meta">
                    {fmtDate(p.created_at)}
                    {copy?.of > 1 && <> • Plan {String(copy.n).padStart(2, '0')} of {copy.of} • matching name</>}
                    {p.id === highlightId && <> • <strong>just uploaded</strong></>}
                  </span>
                </div>
                <button type="button" className="btn btn--primary plan-row__open" onClick={() => onOpen(p)}>
                  Open
                </button>
                <button type="button" className="btn btn--ghost plan-row__more" aria-expanded={open}
                  onClick={() => { setMoreId(open ? null : p.id); setConfirmId(null); }}>
                  More
                </button>
              </div>
              {open && (
                <div className="plan-row__details">
                  <dl>
                    <dt>Uploaded</dt><dd>{new Date(p.created_at).toLocaleString()}</dd>
                    <dt>File type</dt><dd>{p.file_type || '—'}</dd>
                    {copy?.of > 1 && (<><dt>Same name</dt><dd>{copy.of} plans share this file name</dd></>)}
                  </dl>
                  <div className="plan-row__actions">
                    {p.url && (
                      <a className="btn btn--ghost" href={p.url} target="_blank" rel="noreferrer" download={p.name}>
                        Download file
                      </a>
                    )}
                    {confirmId === p.id ? (
                      <>
                        <span className="plan-row__warn">Delete this plan and all its sections?</span>
                        <button type="button" className="btn btn--danger" onClick={() => onDelete(p)}>Delete</button>
                        <button type="button" className="btn btn--ghost" onClick={() => setConfirmId(null)}>Keep</button>
                      </>
                    ) : (
                      <button type="button" className="btn btn--ghost plan-row__delete" onClick={() => setConfirmId(p.id)}>
                        Delete plan…
                      </button>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {shown.length > limit && (
        <button type="button" className="btn btn--ghost plan-list__more" onClick={() => setLimit((l) => l + PAGE)}>
          Show more ({shown.length - limit} more)
        </button>
      )}
    </section>
  );
}
