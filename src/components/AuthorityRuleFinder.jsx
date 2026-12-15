// Authority rule finder: pick what you are installing (tree, structure, light
// pole, service or excavation), then the authority, then the existing service,
// and see that authority's rules. Different authorities have different rules,
// so the authority is chosen before the service.

import { useMemo, useState } from 'react';
import {
  CONDITIONS, authoritiesFor, servicesFor, rulesFor, governing, ruleCount,
} from '../utils/authorityFinder';

const fmt = (v) => (typeof v === 'number' ? `${v.toLocaleString()} mm` : '—');

function statusClass(status) {
  const s = status.toLowerCase();
  if (s.startsWith('verified')) return 'arf-status arf-status--ok';
  if (s.startsWith('gap')) return 'arf-status arf-status--gap';
  return 'arf-status arf-status--check';
}

// Condition to open on for an authority picked from the register: the one it
// has the most rules filed under (core rules first).
function firstConditionFor(authority) {
  if (!authority) return null;
  let best = null;
  let bestScore = 0;
  for (const c of CONDITIONS) {
    const rs = rulesFor(c.key, authority, '', { includeOther: true }).filter((r) => r.condition === c.key);
    const score = rs.filter((r) => r.core).length * 100 + rs.length;
    if (score > bestScore) { best = c.key; bestScore = score; }
  }
  return best;
}

export default function AuthorityRuleFinder({ compact = false, initialAuthority = '', initialCondition = '', title = 'Authority rules' }) {
  // A condition asked for by the caller wins, when the authority has rules for it.
  const startCondition = initialCondition
    && (!initialAuthority || authoritiesFor(initialCondition, { includeOther: true }).includes(initialAuthority))
    ? initialCondition : firstConditionFor(initialAuthority);
  const [condition, setCondition] = useState(startCondition ?? 'Tree');
  const [authority, setAuthority] = useState(startCondition && initialAuthority ? initialAuthority : '');
  const [service, setService] = useState('');
  const [includeOther, setIncludeOther] = useState(
    !!initialAuthority && !!startCondition && !authoritiesFor(startCondition).includes(initialAuthority),
  );
  const opts = { includeOther };

  const authorities = useMemo(() => authoritiesFor(condition, opts), [condition, includeOther]);
  const services = useMemo(
    () => (authority ? servicesFor(condition, authority, opts) : []),
    [condition, authority, includeOther],
  );
  const shown = useMemo(
    () => (authority ? rulesFor(condition, authority, service, opts) : []),
    [condition, authority, service, includeOther],
  );
  const gov = useMemo(() => governing(shown), [shown]);
  const help = CONDITIONS.find((c) => c.key === condition)?.help;

  return (
    <section className={`arf ${compact ? 'arf--compact' : ''}`}>
      {!compact && (
        <header className="arf__head">
          <h2>{title}</h2>
          <p>
            Choose what you are installing, then the authority, then the existing service.
            Each authority has its own rules. {ruleCount()} rules from the services clearance
            workbook.
          </p>
        </header>
      )}

      <div className="arf__pickers">
        <label className="form-field">
          <span className="form-field__label">1. What are you installing?</span>
          <select
            value={condition}
            onChange={(e) => { setCondition(e.target.value); setAuthority(''); setService(''); }}
          >
            {CONDITIONS.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span className="form-field__label">2. Authority ({authorities.length})</span>
          <select
            value={authority}
            onChange={(e) => { setAuthority(e.target.value); setService(''); }}
          >
            <option value="">Select an authority…</option>
            {authorities.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </label>
        <label className="form-field">
          <span className="form-field__label">3. Existing service</span>
          <select value={service} disabled={!authority} onChange={(e) => setService(e.target.value)}>
            <option value="">{authority ? 'All services' : 'Pick an authority first'}</option>
            {services.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="arf__bar">
        {help && <span className="arf__help">{help}</span>}
        <label className="arf__toggle">
          <input
            type="checkbox"
            checked={includeOther}
            onChange={(e) => setIncludeOther(e.target.checked)}
          />
          Show other site checks (outside the service clearance check)
        </label>
      </div>

      {!authority && (
        <p className="arf__empty">
          {authorities.length} authorities have rules for this. Pick one to see them.
        </p>
      )}

      {authority && shown.length === 0 && (
        <p className="arf__empty">No rules recorded for this selection.</p>
      )}

      {authority && shown.length > 0 && (
        <>
          {(gov.h || gov.v) && (
            <p className="arf__governing">
              Largest numeric clearance shown:
              {gov.h && <> horizontal <strong>{fmt(gov.h.h)}</strong> ({gov.h.id})</>}
              {gov.h && gov.v && ';'}
              {gov.v && <> vertical / depth <strong>{fmt(gov.v.v)}</strong> ({gov.v.id})</>}
              . Read each rule: some have conditions or no number.
            </p>
          )}
          <div className="table-wrap">
            <table className="data-table arf__table">
              <thead>
                <tr>
                  <th>Rule</th>
                  <th>Proposed work</th>
                  <th>Existing service</th>
                  <th className="num">Horizontal</th>
                  <th className="num">Vertical / depth</th>
                  <th>Requirement</th>
                  <th>Source</th>
                  <th>Revision / clause</th>
                  <th>Status</th>
                  <th>Checked by / date</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id} className={r.core ? '' : 'arf__row--other'}>
                    <td className="arf__id">
                      {r.id}
                      {r.condition !== condition && (
                        <span className="arf__tag" title={`Filed under ${r.condition}; also applies here`}>
                          also applies
                        </span>
                      )}
                      {!r.core && <span className="arf__tag arf__tag--other">other check</span>}
                    </td>
                    <td>{r.proposedWork}</td>
                    <td>
                      {r.service}
                      {r.assetType && <span className="arf__sub">{r.assetType}</span>}
                    </td>
                    <td className="num">{fmt(r.h)}</td>
                    <td className="num">{fmt(r.v)}</td>
                    <td>
                      {r.requirement}
                      {r.notes && <span className="arf__sub">{r.notes}</span>}
                    </td>
                    <td>
                      {r.source.url ? (
                        <a href={r.source.url} target="_blank" rel="noreferrer">{r.source.doc}</a>
                      ) : (
                        r.source.doc
                      )}
                    </td>
                    <td>
                      {r.revision || <span className="arf__sub">Revision not recorded</span>}
                      {r.clause && <span className="arf__sub">{r.clause}</span>}
                    </td>
                    <td><span className={statusClass(r.status)}>{r.status}</span></td>
                    <td>
                      {r.checkedBy || r.checkedDate
                        ? <span className="verify verify--ok">{[r.checkedBy, r.checkedDate].filter(Boolean).join(', ')}</span>
                        : <span className="verify verify--todo">Not yet checked</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="arf__foot">
            Where two rules apply, the larger clearance governs. Confirm with the asset owner and the
            current BYDA response before design issue.
          </p>
        </>
      )}
    </section>
  );
}
