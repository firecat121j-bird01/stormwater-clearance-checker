// Results for a selected highlight. Two tabs:
//   1. Clearances — a summary table (horizontal + vertical separation and a
//      quick reference link for every nearby service), then per-pair detail.
//   2. Excavation — a guide (as a table) of excavation requirements for each
//      service type present, shown AFTER the user has checked clearances.
//
// Data is looked up from the Revised_Excel-sourced clearance data, combined
// with the authority rules in csvData/clearance_rules.csv (the stricter value
// governs; both are shown). Filters narrow what is listed by authority,
// interaction and work method; they never change the governing values.

import { useMemo, useState } from 'react';
import RiskBadge from './RiskBadge';
import SectionView from './SectionView';
import {
  labelForKey, typeForKey, excavationForType, nominalDepthFor, assessSection,
} from '../utils/clearanceEngine';
import { AUTHORITIES, RELATIONSHIPS, WORK_METHODS, labelFor } from '../data/dropdownOptions';

const fmt = (val) => {
  if (val === 'TBN') return 'TBN';
  if (val == null) return '—';
  return `${val} mm`;
};

// Labels for the Interaction column (orientation + position).
const RELATIONSHIP_LABELS = [
  ...RELATIONSHIPS,
  { value: 'skew', label: 'Skewed crossing' },
  { value: 'connection', label: 'Connects into it' },
  { value: 'unspecified', label: 'Position not specified' },
];

// Position filter. Crossing / parallel are deliberately not filters: the user
// already chose the orientation for every nearby service in the form.
const POSITION_FILTERS = [
  { value: 'above', label: 'Proposed above' },
  { value: 'below', label: 'Proposed below' },
  { value: 'beside', label: 'Beside' },
  { value: 'unknown', label: 'Location unknown' },
  { value: 'unspecified', label: 'Not specified' },
];
const POSITION_VALUES = POSITION_FILTERS.map((p) => p.value);

const RISK_FILTERS = [
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const FLAG_FILTERS = [
  { value: 'clash', label: 'Section-view clash' },
  { value: 'rule', label: 'Authority rule governs' },
  { value: 'tbn', label: 'To be negotiated (TBN)' },
  { value: 'hold', label: 'Hold point' },
  { value: 'nodata', label: 'No published figure' },
  { value: 'skew', label: 'Skewed crossing' },
  { value: 'connection', label: 'Connection (approval)' },
];

// True when an authority rule (an ID like "AG-01") governs the value.
const isRule = (basis) => typeof basis === 'string' && /^[A-Z]{2}-\d+$/.test(basis);

// The pair's position relative to the proposed service ("unspecified" when
// the form recorded none).
function positionOf(p) {
  return p.relationships.find((r) => POSITION_VALUES.includes(r)) ?? 'unspecified';
}

// Things on a pair that need the designer's attention.
function flagsOf(p) {
  const f = [];
  if (p.conflicts?.length) f.push('clash');
  if (isRule(p.governing.hBasis) || isRule(p.governing.vBasis)) f.push('rule');
  if (p.governing.status === 'tbn') f.push('tbn');
  if (p.rules.some((r) => r.kind === 'hold')) f.push('hold');
  if (p.published.status === 'none') f.push('nodata');
  if (p.relationships.includes('skew')) f.push('skew');
  if (p.relationships.includes('connection')) f.push('connection');
  return f;
}

// One row of toggle chips. `selected` is a Set; empty = everything.
function ChipFilter({ label, options, selected, onChange, counts }) {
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

const pass = (set, value) => set.size === 0 || set.has(value);

function ValueCell({ value, basis, published }) {
  return (
    <>
      {fmt(value)}
      {isRule(basis) && (
        <span className="basis-tag" title={`Governed by authority rule ${basis}. Published figure: ${fmt(published)}`}>
          {basis}
        </span>
      )}
    </>
  );
}

function RuleCard({ rule }) {
  const clr = [
    rule.min_horizontal_mm != null ? `H ${rule.min_horizontal_mm} mm` : null,
    rule.min_vertical_mm != null ? `V ${rule.min_vertical_mm} mm` : null,
  ].filter(Boolean).join(' · ');
  const kind = rule.kind === 'hold' ? 'Hold point'
    : rule.kind === 'method' ? labelFor(WORK_METHODS, rule.work_method)
      : 'Separation';
  return (
    <div className={`rule-card rule-card--${rule.base_risk}`}>
      <header>
        <span className="rule-card__id">{rule.id}</span>
        <span className="rule-card__clr">{kind}{clr ? ` · ${clr}` : ''}</span>
        <RiskBadge level={rule.base_risk} compact />
      </header>
      <p className="rule-card__req">{rule.requirement}</p>
      {rule.notes && <p className="rule-card__notes">{rule.notes}</p>}
      <p className="rule-card__source">{rule.source_document}</p>
    </div>
  );
}

function SourceLink({ source }) {
  if (!source) return <span className="src-none">No source</span>;
  const text = `${source.doc}${source.ref ? ` · ${source.ref}` : ''}`;
  return source.url ? (
    <a href={source.url} target="_blank" rel="noreferrer" title={text}>
      {source.doc}
    </a>
  ) : (
    <span title={text}>{source.doc}</span>
  );
}

export default function ClearanceResults({ group, sectionAssets, onSectionAssetsChange }) {
  const [tab, setTab] = useState('clearances');
  const [authFilter, setAuthFilter] = useState(() => new Set());
  const [posFilter, setPosFilter] = useState(() => new Set());
  const [methodFilter, setMethodFilter] = useState(() => new Set());
  const [riskFilter, setRiskFilter] = useState(() => new Set());
  const [flagFilter, setFlagFilter] = useState(() => new Set());

  const proposedKey = group?.proposed_key ?? null;
  const existingKeys = useMemo(
    () => (group?.existing ?? []).map((e) => e.existing_key),
    [group],
  );

  const pairs = useMemo(
    () => (group ? assessSection(group, sectionAssets).pairs : []),
    [group, sectionAssets],
  );

  // Interaction column text: orientation chosen in the form, then position.
  const relsOf = (p) => {
    const rels = p.relationships.filter((r) => !POSITION_VALUES.includes(r));
    // A skewed crossing is shown once, as "Skewed crossing", not also "Crossing".
    return [...(rels.includes('skew') ? rels.filter((r) => r !== 'crossing') : rels), positionOf(p)];
  };
  const relText = (p) => relsOf(p).filter((r) => r !== 'unspecified').map((r) => (r === 'skew' && p.entry?.skew_angle_deg
    ? `Skewed crossing (${p.entry.skew_angle_deg}°)` : labelFor(RELATIONSHIP_LABELS, r))).join(', ');

  const counts = useMemo(() => {
    const auth = {}; const pos = {}; const risk = {}; const flag = {}; const method = {};
    const add = (o, k) => { o[k] = (o[k] ?? 0) + 1; };
    for (const p of pairs) {
      add(auth, p.authority);
      add(pos, positionOf(p));
      add(risk, p.risk.level);
      for (const f of flagsOf(p)) add(flag, f);
      for (const m of new Set(p.rules.filter((r) => r.kind === 'method').map((r) => r.work_method))) add(method, m);
    }
    return { auth, pos, risk, flag, method };
  }, [pairs]);

  // Each row narrows the list; within a row, any selected value matches.
  const visiblePairs = pairs
    .map((p, index) => ({ ...p, index }))
    .filter((p) => pass(authFilter, p.authority)
      && pass(posFilter, positionOf(p))
      && pass(riskFilter, p.risk.level)
      && (flagFilter.size === 0 || flagsOf(p).some((f) => flagFilter.has(f))));

  const rulesShown = (p) => p.rules.filter((r) =>
    pass(authFilter, r.displayAuthority)
    && (r.kind !== 'method' || pass(methodFilter, r.work_method)));

  const filtersOn = authFilter.size + posFilter.size + methodFilter.size
    + riskFilter.size + flagFilter.size > 0;
  const clearFilters = () => {
    setAuthFilter(new Set()); setPosFilter(new Set()); setMethodFilter(new Set());
    setRiskFilter(new Set()); setFlagFilter(new Set());
  };

  // Excavation guide: unique service types across proposed + existing.
  const excTypes = useMemo(() => {
    const types = new Set();
    if (proposedKey) types.add(typeForKey(proposedKey));
    for (const ek of existingKeys) types.add(typeForKey(ek));
    return [...types]
      .map((t) => ({ type: t, guide: excavationForType(t) }))
      .filter((x) => x.guide);
  }, [proposedKey, existingKeys]);

  // Nominal depth of cover for the proposed asset and each existing service,
  // for the table at the top of the Excavation tab. De-duplicated by key.
  const depthRows = useMemo(() => {
    const seen = new Set();
    const out = [];
    const add = (key, role) => {
      if (!key || seen.has(key)) return;
      seen.add(key);
      out.push({ key, role, depth: nominalDepthFor(key) });
    };
    add(proposedKey, 'Proposed');
    for (const ek of existingKeys) add(ek, 'Existing');
    return out;
  }, [proposedKey, existingKeys]);

  if (!group) {
    return (
      <section className="clearance-results">
        <header className="clearance-results__header">
          <h2>Clearance results</h2>
          <p className="clearance-results__empty">
            Select a highlight to see clearances and excavation guidance.
          </p>
        </header>
      </section>
    );
  }

  return (
    <section className="clearance-results">
      <header className="clearance-results__header">
        <h2>Results</h2>
        <p className="clearance-results__note">
          Proposed: <strong>{labelForKey(proposedKey)}</strong>
        </p>
      </header>

      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === 'clearances'}
          className={`tab ${tab === 'clearances' ? 'tab--on' : ''}`}
          onClick={() => setTab('clearances')}
        >
          Clearances
        </button>
        <button
          role="tab"
          aria-selected={tab === 'excavation'}
          className={`tab ${tab === 'excavation' ? 'tab--on' : ''}`}
          onClick={() => setTab('excavation')}
        >
          Excavation guide
        </button>
        <button
          role="tab"
          aria-selected={tab === 'section'}
          className={`tab ${tab === 'section' ? 'tab--on' : ''}`}
          onClick={() => setTab('section')}
        >
          Section view
        </button>
      </div>

      {tab === 'clearances' && (
        <div className="tab-panel">
          {/* Summary table — always shown; the quick reference lives here. */}
          <h3 className="section-title">
            Minimum separation summary
            <span className="section-title__sub">
              {labelForKey(proposedKey)} vs each nearby service
            </span>
          </h3>
          <div className="filters">
            <ChipFilter label="Authority" selected={authFilter} onChange={setAuthFilter}
              counts={counts.auth}
              options={AUTHORITIES.filter((a) => counts.auth[a.value])} />
            <ChipFilter label="Position" selected={posFilter} onChange={setPosFilter}
              counts={counts.pos}
              options={POSITION_FILTERS.filter((o) => counts.pos[o.value])} />
            <ChipFilter label="Work method" selected={methodFilter} onChange={setMethodFilter}
              counts={counts.method}
              options={WORK_METHODS.filter((o) => counts.method[o.value])} />
            <ChipFilter label="Risk" selected={riskFilter} onChange={setRiskFilter}
              counts={counts.risk}
              options={RISK_FILTERS.filter((o) => counts.risk[o.value])} />
            {Object.keys(counts.flag).length > 0 && (
              <ChipFilter label="Needs attention" selected={flagFilter} onChange={setFlagFilter}
                counts={counts.flag}
                options={FLAG_FILTERS.filter((o) => counts.flag[o.value])} />
            )}
            <p className="filters__hint">
              Work method only shows or hides that method&apos;s rules below; it never changes
              clearances. The interaction type (parallel, perpendicular, skewed, connection) is set per service in the form.
            </p>
            {filtersOn && (
              <button type="button" className="filters__clear" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Existing service</th>
                  <th>Interaction</th>
                  <th className="num">Horizontal</th>
                  <th className="num">Vertical</th>
                  <th>Confidence</th>
                  <th>Risk</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                {visiblePairs.map((p) => (
                  <tr key={p.index} className={p.governing.status === 'tbn' ? 'row--warn' : ''}>
                    <td>{labelForKey(p.key)}</td>
                    <td>{relText(p)}</td>
                    {p.governing.status === 'connection' ? (
                      <td className="num strong" colSpan={2}>Junction — n/a</td>
                    ) : (<>
                    <td className="num strong">
                      <ValueCell value={p.governing.h} basis={p.governing.hBasis} published={p.published.h} />
                    </td>
                    <td className="num strong">
                      <ValueCell value={p.governing.v} basis={p.governing.vBasis} published={p.published.v} />
                    </td>
                    </>)}
                    <td>
                      {p.published.confidence ? (
                        <span className={`conf conf--${p.published.confidence}`}>
                          {p.published.status === 'calc' ? 'Calculated'
                            : p.published.confidence === 'high' ? 'High' : 'Medium · SOCC'}
                        </span>
                      ) : '—'}
                    </td>
                    <td><RiskBadge level={p.risk.level} compact /></td>
                    <td className="ref-cell"><SourceLink source={p.published.source} /></td>
                  </tr>
                ))}
                {visiblePairs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="filters__none">
                      No nearby services match these filters.{' '}
                      <button type="button" className="link-btn" onClick={clearFilters}>Clear filters</button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {visiblePairs.some((p) => isRule(p.governing.hBasis) || isRule(p.governing.vBasis)) && (
            <p className="callout">
              A rule ID next to a value (e.g. <span className="basis-tag">AG-01</span>) means an
              authority rule is stricter than the published figure and governs. Hover it to see
              the published figure; both are listed in the detail below.
            </p>
          )}

          {visiblePairs.some((p) => p.governing.status === 'tbn') && (
            <p className="callout callout--warn">
              <strong>TBN</strong> = to be negotiated with the asset owner. No fixed
              separation is published for that pair; contact the authority before work.
            </p>
          )}

          {/* Per-pair detail with risk factors. */}
          <div className="pair-detail-grid">
          {visiblePairs.map((p) => {
            const shown = rulesShown(p);
            const hidden = p.rules.length - shown.length;
            const published = p.published;
            return (
            <div key={p.index} className="pair-detail">
              <div className="pair-detail__head">
                <h4>{labelForKey(proposedKey)} <span>near</span> {labelForKey(p.key)}</h4>
                <RiskBadge level={p.risk.level} />
              </div>
              <div className="pair-detail__nums">
                <div className="stat">
                  <span className="stat__k">Horizontal</span>
                  <span className="stat__v">{fmt(p.governing.h)}</span>
                  {published.hNote && <span className="stat__note">{published.hNote}</span>}
                </div>
                <div className="stat">
                  <span className="stat__k">Vertical</span>
                  <span className="stat__v">{fmt(p.governing.v)}</span>
                  {published.vNote && <span className="stat__note">{published.vNote}</span>}
                </div>
                {published.extra && (
                  <div className="stat">
                    <span className="stat__k">{published.extra.label}</span>
                    <span className="stat__v">{fmt(published.extra.mm)}</span>
                  </div>
                )}
              </div>
              {(isRule(p.governing.hBasis) || isRule(p.governing.vBasis)) && (
                <p className="pair-detail__compare">
                  Published figure: H {fmt(published.h)} · V {fmt(published.v)}.
                  Authority rules: {isRule(p.governing.hBasis) ? `H ${fmt(p.governing.h)} (${p.governing.hBasis})` : 'H not stricter'}
                  {' · '}
                  {isRule(p.governing.vBasis) ? `V ${fmt(p.governing.v)} (${p.governing.vBasis})` : 'V not stricter'}.
                  The stricter value governs.
                </p>
              )}
              <p className="pair-detail__src">
                Source: <SourceLink source={published.source} />
                {published.source?.ref ? ` (${published.source.ref})` : ''}
              </p>
              <ul className="factors">
                {p.risk.factors.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
              {(shown.length > 0 || hidden > 0) && (
                <details className="pair-rules" open={filtersOn}>
                  <summary className="pair-rules__title">
                    Authority rules ({shown.length}{hidden ? ` of ${p.rules.length}, ${hidden} hidden by filters` : ''})
                  </summary>
                  {shown.map((r) => <RuleCard key={r.id} rule={r} />)}
                </details>
              )}
            </div>
            );
          })}
          </div>
        </div>
      )}

      {tab === 'excavation' && (
        <div className="tab-panel">
          <h3 className="section-title">
            Nominal depth of cover
            <span className="section-title__sub">proposed &amp; existing assets</span>
          </h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Role</th>
                  <th className="num">Nominal depth</th>
                  <th className="num">Published range</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                {depthRows.map(({ key, role, depth }) => (
                  <tr key={key}>
                    <td>{labelForKey(key)}</td>
                    <td>{role}</td>
                    <td className="num strong">{depth ? `${depth.nominalMm} mm` : '—'}</td>
                    <td className="num">{depth ? `${depth.rangeText} mm` : 'Not published'}</td>
                    <td className="ref-cell">
                      {depth?.source ? <SourceLink source={depth.source} /> : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Where the nominal depth figures come from — section & page */}
          {(() => {
            const src = depthRows.find((d) => d.depth)?.depth?.source;
            if (!src) return null;
            return (
              <p className="depth-source">
                <strong>Source:</strong>{' '}
                {src.url ? (
                  <a href={src.url} target="_blank" rel="noreferrer">{src.doc}</a>
                ) : src.doc}
                {src.title ? <> — {src.title}</> : null}
                {src.ref ? <> · <strong>{src.ref}</strong></> : null}
                {src.standard ? <><br /><span className="depth-source__std">{src.standard}</span></> : null}
              </p>
            );
          })()}

          <p className="callout">
            Excavation requirements for the service types in this highlight. Use as a
            planning guide — confirm the method and permits with each authority.
          </p>
          {excTypes.map(({ type, guide }) => (
            <div key={type} className="exc-block">
              <h3 className="section-title">
                {type === 'trees_structures' ? 'Trees & structures' : type.charAt(0).toUpperCase() + type.slice(1)}
                <span className="section-title__sub">{guide.authority}</span>
              </h3>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Process</th>
                      <th>Minimum distance / requirement</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guide.rows.map((row, i) => (
                      <tr key={i}>
                        <td>{row.process}{row.section ? <span className="sec"> ({row.section})</span> : null}</td>
                        <td className="strong">{row.distance || '—'}</td>
                        <td>{row.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* One entry per source document, each with its own section/page
                  and link (telecoms have separate Telstra and Optus documents). */}
              {(guide.docs?.length ? guide.docs : [{
                authority: guide.authority, title: guide.doc, url: guide.url, ref: null,
              }]).map((d, di) => (
                <p className="pair-detail__src" key={di}>
                  <strong>{d.authority}</strong> —{' '}
                  {d.url ? (
                    <a href={d.url} target="_blank" rel="noreferrer">{d.title}</a>
                  ) : d.title}
                  {d.ref && d.ref !== 'Refer document' ? <> · {d.ref}</> : null}
                </p>
              ))}

              {/* Full authority tables (Sydney Water publishes three of them,
                  shown whenever a water, sewer or stormwater asset is present). */}
              {(guide.tables ?? []).map((t, ti) => (
                <div className="exc-subtable" key={ti}>
                  <div className="group-h">{t.title}</div>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          {t.columns.map((c, ci) => (
                            <th key={ci} className={ci > 0 && ci < t.columns.length - 1 ? '' : ''}>{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {t.rows.map((row, ri) => (
                          <tr key={ri}>
                            {row.map((cell, ci) => (
                              <td key={ci} className={ci === 1 ? 'strong' : ''}>{cell || '—'}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {t.note && <p className="exc-subtable__note">{t.note}</p>}
                  {t.source && (
                    <p className="pair-detail__src">
                      <strong>{t.source.authority}</strong> —{' '}
                      {t.source.url ? (
                        <a href={t.source.url} target="_blank" rel="noreferrer">{t.source.title}</a>
                      ) : t.source.title}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ))}
          {excTypes.length === 0 && (
            <p className="clearance-results__empty">
              No excavation guidance available for these service types.
            </p>
          )}
        </div>
      )}

      {tab === 'section' && (
        <SectionView
          annotation={group}
          assets={sectionAssets}
          onAssetsChange={onSectionAssetsChange}
        />
      )}
    </section>
  );
}
