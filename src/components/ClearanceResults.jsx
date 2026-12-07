// Results for a selected highlight. Two tabs:
//   1. Clearances — a summary table (horizontal + vertical separation and a
//      quick reference link for every nearby service), then per-pair detail.
//   2. Excavation — a guide (as a table) of excavation requirements for each
//      service type present, shown AFTER the user has checked clearances.
//
// Data is looked up from the Revised_Excel-sourced clearance data.

import { useMemo, useState } from 'react';
import RiskBadge from './RiskBadge';
import SectionView from './SectionView';
import {
  labelForKey, typeForKey, lookupClearance, riskForPair, excavationForType, nominalDepthFor,
} from '../utils/clearanceEngine';

const fmt = (val) => {
  if (val === 'TBN') return 'TBN';
  if (val == null) return '—';
  return `${val} mm`;
};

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

  const proposedKey = group?.proposed_key ?? null;
  const existingKeys = useMemo(
    () => (group?.existing ?? []).map((e) => e.existing_key),
    [group],
  );

  const pairs = useMemo(() => {
    if (!proposedKey) return [];
    return existingKeys.map((ek) => {
      const clearance = lookupClearance(proposedKey, ek);
      const risk = riskForPair(proposedKey, ek, clearance);
      return { existingKey: ek, clearance, risk };
    });
  }, [proposedKey, existingKeys]);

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
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Existing service</th>
                  <th className="num">Horizontal</th>
                  <th className="num">Vertical</th>
                  <th>Confidence</th>
                  <th>Risk</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                {pairs.map(({ existingKey, clearance, risk }) => (
                  <tr key={existingKey} className={clearance.status === 'tbn' ? 'row--warn' : ''}>
                    <td>{labelForKey(existingKey)}</td>
                    <td className="num strong">{fmt(clearance.h)}</td>
                    <td className="num strong">{fmt(clearance.v)}</td>
                    <td>
                      {clearance.confidence ? (
                        <span className={`conf conf--${clearance.confidence}`}>
                          {clearance.confidence === 'high' ? 'High' : 'Medium · SOCC'}
                        </span>
                      ) : '—'}
                    </td>
                    <td><RiskBadge level={risk.level} compact /></td>
                    <td className="ref-cell"><SourceLink source={clearance.source} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pairs.some((p) => p.clearance.status === 'tbn') && (
            <p className="callout callout--warn">
              <strong>TBN</strong> = to be negotiated with the asset owner. No fixed
              separation is published for that pair; contact the authority before work.
            </p>
          )}

          {/* Per-pair detail with risk factors. */}
          <div className="pair-detail-grid">
          {pairs.map(({ existingKey, clearance, risk }) => (
            <div key={existingKey} className="pair-detail">
              <div className="pair-detail__head">
                <h4>{labelForKey(proposedKey)} <span>near</span> {labelForKey(existingKey)}</h4>
                <RiskBadge level={risk.level} />
              </div>
              <div className="pair-detail__nums">
                <div className="stat">
                  <span className="stat__k">Horizontal</span>
                  <span className="stat__v">{fmt(clearance.h)}</span>
                </div>
                <div className="stat">
                  <span className="stat__k">Vertical</span>
                  <span className="stat__v">{fmt(clearance.v)}</span>
                </div>
              </div>
              <p className="pair-detail__src">
                Source: <SourceLink source={clearance.source} />
                {clearance.source?.ref ? ` (${clearance.source.ref})` : ''}
              </p>
              <ul className="factors">
                {risk.factors.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
          ))}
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
                {type.charAt(0).toUpperCase() + type.slice(1)}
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
          proposedKey={proposedKey}
          existing={group?.existing ?? []}
          assets={sectionAssets}
          onAssetsChange={onSectionAssetsChange}
        />
      )}
    </section>
  );
}
