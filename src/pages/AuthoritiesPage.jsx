// Authorities: the Project A register (who owns what, where, the key rule,
// guideline edition, how to get the data, phase and confidence) and the
// authority rule finder. "See rules" on a register card opens the finder on
// that authority.

import { useMemo, useRef, useState } from 'react';
import AuthorityRuleFinder from '../components/AuthorityRuleFinder';
import {
  AUTHORITIES, CATEGORIES, PHASES, searchAuthorities, confidenceKey, AUTHORITY_RULE_NAMES,
} from '../utils/authorityRegister';

function Chip({ on, onClick, children }) {
  return (
    <button type="button" className={`chip ${on ? 'chip--on' : ''}`} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

function AuthorityCard({ a, onRules }) {
  return (
    <article className="auth-card" id={`auth-${a.id}`}>
      <header className="auth-card__head">
        <div>
          <span className="auth-card__cat">{a.category}</span>
          <h3>{a.authority}</h3>
        </div>
        <div className="auth-card__badges">
          {a.phase && <span className={`auth-badge auth-badge--p${a.phase}`}>Phase {a.phase}</span>}
          <span className={`auth-badge auth-badge--${a.winter.key}`} title={a.winter.detail}>
            {a.winter.label}
          </span>
        </div>
      </header>

      <dl className="auth-card__facts">
        <dt>Assets</dt><dd>{a.assets}</dd>
        <dt>Where</dt><dd>{a.where}</dd>
        <dt>Key rule</dt><dd>{a.key_rule}</dd>
        <dt>Guideline</dt>
        <dd>
          {a.url ? <a href={a.url} target="_blank" rel="noreferrer">{a.guideline}</a> : a.guideline}
        </dd>
        <dt>Data from</dt><dd>{a.data_source}</dd>
        {a.winter.detail && (<><dt>Winter tool</dt><dd>Partly: {a.winter.detail}</dd></>)}
      </dl>

      <footer className="auth-card__foot">
        <span className={`auth-conf auth-conf--${confidenceKey(a.confidence)}`}>
          Confidence: {a.confidence}
        </span>
        {a.ruleCount > 0 ? (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => onRules(a)}>
            See {a.ruleCount} rule{a.ruleCount === 1 ? '' : 's'} →
          </button>
        ) : (
          <span className="auth-card__norules">No rules in the rule finder yet</span>
        )}
      </footer>
    </article>
  );
}

export default function AuthoritiesPage({ onBack }) {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [phase, setPhase] = useState(null);
  const [onlyNew, setOnlyNew] = useState(false);
  const [finderAuthority, setFinderAuthority] = useState('');
  const [finderKey, setFinderKey] = useState(0);
  const finderRef = useRef(null);

  const shown = useMemo(
    () => searchAuthorities({ q, category, phase, onlyNew }),
    [q, category, phase, onlyNew],
  );
  const counts = useMemo(() => ({
    p1: AUTHORITIES.filter((a) => a.phase === 1).length,
    fresh: AUTHORITIES.filter((a) => a.winter.key === 'no').length,
  }), []);

  const openRules = (a) => {
    setFinderAuthority(a.finder.find((n) => AUTHORITY_RULE_NAMES.has(n)) ?? '');
    setFinderKey((k) => k + 1);
    requestAnimationFrame(() => finderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  return (
    <div className="authorities">
      <div className="authorities__top">
        <button type="button" className="btn btn--ghost btn--sm" onClick={onBack}>← Home</button>
      </div>
      <header className="authorities__head">
        <p className="home__eyebrow">Project A · clearance authorities and priorities</p>
        <h1>Authorities</h1>
        <p>
          {AUTHORITIES.length} authorities whose assets a Sydney job may meet. {counts.p1} are
          phase 1 and {counts.fresh} are not in the winter tool. Check each against the current BYDA
          response and the authority&apos;s own guideline before design issue.
        </p>
      </header>

      <section className="authorities__filters" aria-label="Filter authorities">
        <input
          type="search"
          className="authorities__search"
          placeholder="Search authority, asset, suburb or rule…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="chip-row">
          <Chip on={!category} onClick={() => setCategory('')}>All</Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c} on={category === c} onClick={() => setCategory(category === c ? '' : c)}>{c}</Chip>
          ))}
        </div>
        <div className="chip-row">
          <Chip on={!phase} onClick={() => setPhase(null)}>Any phase</Chip>
          {PHASES.map((p) => (
            <Chip key={p.value} on={phase === p.value} onClick={() => setPhase(phase === p.value ? null : p.value)}>
              {p.label}
            </Chip>
          ))}
          <label className="authorities__toggle">
            <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} />
            Only authorities not fully in the winter tool
          </label>
        </div>
        <p className="authorities__count">Showing {shown.length} of {AUTHORITIES.length}</p>
      </section>

      <section className="auth-grid">
        {shown.map((a) => <AuthorityCard key={a.id} a={a} onRules={openRules} />)}
        {shown.length === 0 && <p className="arf__empty">No authority matches these filters.</p>}
      </section>

      <div ref={finderRef}>
        <AuthorityRuleFinder key={finderKey} initialAuthority={finderAuthority} title="Authority rule finder" />
      </div>
    </div>
  );
}
