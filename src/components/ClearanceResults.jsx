// Results for a selected highlight. Two tabs:
//   1. Clearances — a summary table (horizontal + vertical separation and a
//      quick reference link for every nearby service), then per-pair detail.
//   2. Excavation — depth of cover, then the excavation requirements that
//      protect the existing assets in the section (ExcavationGuide.jsx),
//      filterable by asset, owner and activity, without repeats.
//
// Data is looked up from the Revised_Excel-sourced clearance data, combined
// with the authority rules in csvData/clearance_rules.csv (the stricter value
// governs; both are shown). Filters narrow what is listed by authority,
// interaction and work method; they never change the governing values.

import { useMemo, useState } from 'react';
import RiskBadge from './RiskBadge';
import SectionView from './SectionView';
import ExcavationGuide from './ExcavationGuide';
import AuthorityRuleFinder from './AuthorityRuleFinder';
import { finderAuthorityForOwner } from '../utils/authorityRegister';
import ChipFilter, { pass } from './ChipFilter';
import {
  labelForKey, nominalDepthFor, assessSection,
} from '../utils/clearanceEngine';
import { AUTHORITIES, RELATIONSHIPS, WORK_METHODS, labelFor } from '../data/dropdownOptions';
import { citeText, versionText, refTypeLabel, isUnofficialUrl } from '../utils/sources';
import { OWNERS, OWNER_BY_ID, ownerName } from '../data/assetOwners';

// Authority filter values: the picked asset owner when there is one, else the
// authority for the asset type (notes saved before owners were recorded).
const AUTH_OPTIONS = [
  ...OWNERS.map((o) => ({ value: o.id, label: o.name })),
  ...AUTHORITIES.filter((a) => !OWNER_BY_ID[a.value]),
];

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
  { value: 'measured_fail', label: 'Measured below requirement' },
  { value: 'clash', label: 'Section-view clash' },
  { value: 'rule', label: 'Authority rule governs' },
  { value: 'tbn', label: 'To be negotiated (TBN)' },
  { value: 'hold', label: 'Hold point' },
  { value: 'nodata', label: 'No published figure' },
  { value: 'secondary', label: 'General guidance only (SOCC)' },
  { value: 'owner', label: 'Owner not verified' },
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
  if (p.measured?.status === 'fail') f.push('measured_fail');
  if (p.conflicts?.length) f.push('clash');
  if (isRule(p.governing.hBasis) || isRule(p.governing.vBasis)) f.push('rule');
  if (p.governing.status === 'tbn') f.push('tbn');
  if (p.rules.some((r) => r.kind === 'hold')) f.push('hold');
  if (p.published.status === 'none') f.push('nodata');
  if (p.secondaryOnly) f.push('secondary');
  if (p.ownerVerified === false) f.push('owner');
  if (p.relationships.includes('skew')) f.push('skew');
  if (p.relationships.includes('connection')) f.push('connection');
  return f;
}


function ValueCell({ value, basis, published, secondary }) {
  return (
    <>
      {fmt(value)}
      {isRule(basis) && (
        <span className="basis-tag"
          title={`Governed by authority rule ${basis}. ${secondary ? 'General SOCC' : 'Published'} figure: ${fmt(published)}`}>
          {basis}
        </span>
      )}
      {basis === 'published' && secondary && (
        <span className="basis-tag basis-tag--secondary" title="General guidance from the SOCC guide (secondary reference)">
          SOCC
        </span>
      )}
    </>
  );
}

// Where the governing value comes from, in words.
function basisOf(p) {
  if (p.published.status === 'calc') return { text: 'Calculated', cls: 'calc' };
  if (p.governing.status === 'connection') return { text: 'Junction', cls: 'calc' };
  if (p.published.status === 'none' && !p.values.owner.present) return { text: 'No data', cls: 'none' };
  if (p.secondaryOnly) return { text: 'SOCC only · secondary', cls: 'secondary' };
  if (p.ownerVerified === false) return { text: 'Asset type · owner not verified', cls: 'secondary' };
  if (p.values.general) return { text: 'Owner rule (SOCC also shown)', cls: 'owner' };
  return { text: 'Asset owner', cls: 'owner' };
}

// Label for the owner / authority dataset row in the detail card.
function ownerRowLabel(p) {
  if (!p.owner) return 'Asset owner / authority';
  if (p.ownerVerified === false) return `Asset-type requirement (not verified for ${p.owner.name})`;
  const rules = [p.values.owner.hBasis, p.values.owner.vBasis]
    .map((b) => p.rules.find((r) => r.id === b)).filter(Boolean);
  const onlyOtherOwners = rules.length > 0 && rules.length === [p.values.owner.hBasis, p.values.owner.vBasis].filter(Boolean).length
    && rules.every((r) => r.otherOwner);
  return onlyOtherOwners
    ? `Authority requirement (recorded for another owner, not ${p.owner.name})`
    : `${p.owner.name} / authority`;
}

// Citation for whatever a governing value is based on: a rule ID (with the
// rule's first source) or the published figure.
function basisCite(p, basis) {
  if (basis === 'published') {
    return p.published.register
      ? citeText(p.published.register, p.published.source?.ref)
      : p.published.source?.doc ?? '';
  }
  const rule = p.rules.find((r) => r.id === basis);
  if (!rule) return basis ?? '';
  return `${rule.id} — ${rule.sources?.[0] ? citeText(rule.sources[0], rule.clause) : rule.cited_as}`;
}

// Cited register documents with versions, linked.
function SourceList({ sources, clause, fallback }) {
  if (!sources?.length) return <span>{fallback || 'No source recorded'}</span>;
  return sources.map((src, i) => (
    <span key={src.id} className="src-item">
      {i > 0 ? '; ' : ''}
      {src.url ? (
        <a href={src.url} target="_blank" rel="noreferrer" title={refTypeLabel(src.reference_type)}>
          {citeText(src, i === 0 ? clause : '')}
        </a>
      ) : citeText(src, i === 0 ? clause : '')}
      {src.reference_type === 'secondary' && <em className="src-secondary"> (secondary)</em>}
      {isUnofficialUrl(src.url) && <em className="src-warn"> (unofficial link)</em>}
    </span>
  ));
}

function OwnerTag({ p }) {
  if (!p.owner) return null;
  return (
    <span className={`owner-tag ${p.ownerVerified === false ? 'owner-tag--unverified' : ''}`}>
      {p.owner.name}{p.ownerVerified === false ? ' · not verified' : ''}
    </span>
  );
}

function RuleCard({ rule, owner }) {
  const clr = [
    rule.min_horizontal_mm != null ? `H ${rule.min_horizontal_mm} mm` : null,
    rule.min_vertical_mm != null ? `V ${rule.min_vertical_mm} mm` : null,
  ].filter(Boolean).join(' · ');
  const kind = rule.kind === 'condition' ? 'Condition'
    : rule.kind === 'hold' ? 'Hold point'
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
      {rule.otherOwner && owner && (
        <p className="rule-card__owner-note">
          Recorded for {labelFor(AUTH_OPTIONS, rule.authority)} assets; this asset&apos;s owner is {owner.name}.
          Applied so the clearance is not reduced — confirm which requirement applies.
        </p>
      )}
      {rule.notes && <p className="rule-card__notes">{rule.notes}</p>}
      <p className="rule-card__source">
        <SourceList sources={rule.sources} clause={rule.clause} fallback={rule.cited_as} />
        {!rule.clause && <span className="src-warn"> · clause not recorded</span>}
      </p>
    </div>
  );
}

function SourceLink({ source, register }) {
  if (!source) return <span className="src-none">No source</span>;
  const reg = register ?? null;
  const text = `${source.doc}${reg ? ` (${versionText(reg)})` : ''}${source.ref ? ` · ${source.ref}` : ''}`;
  return source.url ? (
    <a href={source.url} target="_blank" rel="noreferrer" title={text}>
      {source.doc}
    </a>
  ) : (
    <span title={text}>{source.doc}</span>
  );
}

export default function ClearanceResults({ group, sectionAssets, onSectionAssetsChange, referenceOnly = false, reportControls }) {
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
    (pass(authFilter, r.displayAuthority) || authFilter.has(p.authority))
    && (r.kind !== 'method' || pass(methodFilter, r.work_method)));

  const filtersOn = authFilter.size + posFilter.size + methodFilter.size
    + riskFilter.size + flagFilter.size > 0;
  const clearFilters = () => {
    setAuthFilter(new Set()); setPosFilter(new Set()); setMethodFilter(new Set());
    setRiskFilter(new Set()); setFlagFilter(new Set());
  };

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
          {group.proposed_authority ? <> — Authority: <strong>{ownerName(group.proposed_authority)}</strong></> : null}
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
          aria-selected={tab === 'authority'}
          className={`tab ${tab === 'authority' ? 'tab--on' : ''}`}
          onClick={() => setTab('authority')}
        >
          Authority rules
        </button>
        {!referenceOnly && <button
          role="tab"
          aria-selected={tab === 'section'}
          className={`tab ${tab === 'section' ? 'tab--on' : ''}`}
          onClick={() => setTab('section')}
        >
          Section view
        </button>}
      </div>

      {tab === 'authority' && (
        <div className="tab-panel">
          <p className="arf__intro">
            Every authority's own rules, including trees, structures, light poles and excavation.
            Opens on the owner of the first nearby service that has rules.
          </p>
          <AuthorityRuleFinder
            compact
            initialAuthority={(group?.existing ?? []).map((e) => finderAuthorityForOwner(e.existing_authority)).find(Boolean) ?? ''}
          />
        </div>
      )}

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
              options={AUTH_OPTIONS.filter((a) => counts.auth[a.value])} />
            {/* Only useful once at least one pair has a recorded position. */}
            {Object.keys(counts.pos).some((k) => k !== 'unspecified') && (
              <ChipFilter label="Position" selected={posFilter} onChange={setPosFilter}
                counts={counts.pos}
                options={POSITION_FILTERS.filter((o) => counts.pos[o.value])} />
            )}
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
                  <th>Basis</th>
                  <th>Risk</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                {visiblePairs.map((p) => (
                  <tr key={p.index} className={p.measured?.status === 'fail' ? 'row--fail' : p.governing.status === 'tbn' ? 'row--warn' : ''}>
                    <td>{labelForKey(p.key)}{p.owner ? <><br /><OwnerTag p={p} /></> : null}</td>
                    <td>{relText(p)}</td>
                    {p.governing.status === 'connection' ? (
                      <td className="num strong" colSpan={2}>Junction — n/a</td>
                    ) : (<>
                    <td className="num strong">
                      <ValueCell value={p.governing.h} basis={p.governing.hBasis} published={p.published.h} secondary={!!p.values.general} />
                      {p.measured && (p.measured.status === 'ok' || p.measured.status === 'fail') && (
                        <span
                          className={`measured-chip measured-chip--${p.measured.status}`}
                          title={p.entry.measured_h?.method === 'plan' ? `Measured on the plan (scale ${p.entry.measured_h.scale})` : 'Entered by the engineer'}
                        >
                          {p.measured.status === 'ok' ? '✓' : '✗'} {(p.measured.mm / 1000).toFixed(2)} m {p.entry.measured_h?.method === 'plan' ? 'measured' : 'entered'}
                        </span>
                      )}
                    </td>
                    <td className="num strong">
                      <ValueCell value={p.governing.v} basis={p.governing.vBasis} published={p.published.v} secondary={!!p.values.general} />
                    </td>
                    </>)}
                    <td>
                      <span className={`basis basis--${basisOf(p).cls}`}>{basisOf(p).text}</span>
                    </td>
                    <td><RiskBadge level={p.risk.level} compact /></td>
                    <td className="ref-cell">
                      {isRule(p.governing.hBasis) || isRule(p.governing.vBasis) ? (
                        <span title={[...new Set([p.governing.hBasis, p.governing.vBasis])].filter(Boolean).map((bs) => basisCite(p, bs)).join('\n')}>
                          {[...new Set([p.governing.hBasis, p.governing.vBasis])].filter(isRule).map((bs) => basisCite(p, bs)).join('; ')}
                        </span>
                      ) : <SourceLink source={p.published.source} register={p.published.register} />}
                    </td>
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
              authority rule governs. <span className="basis-tag basis-tag--secondary">SOCC</span> means
              the value is general guidance from the SOCC guide (a secondary reference). The asset
              owner&apos;s requirement and the SOCC figure are listed separately in the detail below;
              the stricter governs.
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
                <h4>
                  {labelForKey(proposedKey)} <span>near</span> {labelForKey(p.key)}
                  {p.owner ? <> <span>—</span> <OwnerTag p={p} /></> : null}
                </h4>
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
              {p.governing.status !== 'connection' && p.published.status !== 'calc' && (
                <table className="dataset-compare">
                  <thead>
                    <tr><th>Dataset</th><th className="num">H</th><th className="num">V</th></tr>
                  </thead>
                  <tbody>
                    <tr className={p.values.owner.present ? '' : 'dataset-compare--missing'}>
                      <td>
                        {ownerRowLabel(p)}
                      </td>
                      {p.values.owner.present ? (<>
                        <td className="num">{fmt(p.values.owner.h)}</td>
                        <td className="num">{fmt(p.values.owner.v)}</td>
                      </>) : (
                        <td colSpan={2}>Not recorded</td>
                      )}
                    </tr>
                    <tr className={`dataset-compare__ref ${p.values.owner.present ? '' : 'dataset-compare--missing'}`}>
                      <td colSpan={3}>
                        {p.values.owner.present
                          ? [...new Set([p.values.owner.hBasis, p.values.owner.vBasis])]
                            .filter(Boolean).map((bs) => basisCite(p, bs)).join(' · ')
                          : 'Confirm the owner-specific clearance with the asset owner.'}
                      </td>
                    </tr>
                    {p.values.general && (<>
                      <tr className="dataset-compare--secondary">
                        <td>General guidance (SOCC, secondary)</td>
                        <td className="num">{fmt(p.values.general.h)}</td>
                        <td className="num">{fmt(p.values.general.v)}</td>
                      </tr>
                      <tr className="dataset-compare--secondary dataset-compare__ref">
                        <td colSpan={3}>{citeText(p.values.general.register, p.values.general.source?.ref)}</td>
                      </tr>
                    </>)}
                  </tbody>
                </table>
              )}
              <p className="pair-detail__src">
                {p.published.status === 'calc' ? 'Source' : 'Published source'}:{' '}
                <SourceLink source={published.source} register={published.register} />
                {published.source?.ref ? ` (${published.source.ref})` : ''}
                {published.register ? ` · ${versionText(published.register)}` : ''}
              </p>
              <ul className="factors">
                {p.risk.factors.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
              {(shown.length > 0 || hidden > 0) && (
                <details className="pair-rules" open={filtersOn}>
                  <summary className="pair-rules__title">
                    Authority rules ({shown.length}{hidden ? ` of ${p.rules.length}, ${hidden} hidden by filters` : ''})
                  </summary>
                  {shown.map((r) => <RuleCard key={r.id} rule={r} owner={p.owner} />)}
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
          <ExcavationGuide proposedKey={proposedKey} existing={group.existing ?? []} reportControls={reportControls}
            summary={<div className="eg-separation">
              <h4>Minimum separation summary</h4>
              <p className="eg-meta">Separation is not the same as minimum powered excavation distance.</p>
              {pairs.length===0 && <p>No nearby service recorded.</p>}
              {pairs.map((p,i)=><div className="eg-separation__item" key={i}>
                <div className="eg-separation__row">
                  <div className="eg-separation__asset"><strong>{labelForKey(p.key)}</strong><div className="eg-meta">{relText(p) || 'Interaction not specified'} {p.owner && <> · <OwnerTag p={p}/></>}</div><RiskBadge level={p.risk.level}/></div>
                  {p.governing.status==='connection'?<div className="eg-separation__metric"><span>Separation</span><strong>Junction — n/a</strong></div>:<div className="eg-separation__metrics">
                    <div className="eg-separation__metric"><span>Horizontal</span><strong>{fmt(p.governing.h)}</strong></div>
                    <div className="eg-separation__metric"><span>Vertical</span><strong>{fmt(p.governing.v)}</strong></div>
                  </div>}
                </div>
                <details className="eg-separation__details">
                  <summary>View details: source, conditions and reference basis</summary>
                  <p><strong>Reference basis:</strong> {basisOf(p).text}</p>
                  {p.governing.status==='tbn' && <p className="callout callout--warn">TBN — to be negotiated with the asset owner.</p>}
                  {[...new Set([p.governing.hBasis,p.governing.vBasis])].filter(Boolean).map(bs=><p key={bs}>{basisCite(p,bs)}</p>)}
                  <p><SourceLink source={p.published.source} register={p.published.register}/></p>
                  {p.published.hNote && <p>Horizontal: {p.published.hNote}</p>}
                  {p.published.vNote && <p>Vertical: {p.published.vNote}</p>}
                  {p.published.extra && <p>{p.published.extra.label}: {fmt(p.published.extra.mm)}</p>}
                  <ul className="factors">{p.risk.factors.map((f,j)=><li key={j}>{f}</li>)}</ul>
                  <button type="button" className="link-btn" onClick={()=>setTab('clearances')}>Full clearance rules and source comparison</button>
                </details>
              </div>)}
            </div>}
            depthContent={<>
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


            </>}
          />
        </div>
      )}

      {!referenceOnly && tab === 'section' && (
        <SectionView
          annotation={group}
          assets={sectionAssets}
          onAssetsChange={onSectionAssetsChange}
        />
      )}
    </section>
  );
}
