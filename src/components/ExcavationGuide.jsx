// Presentation only: existing excavation engine still determines applicability.
// Each requirement is displayed once; source register entries are listed once.
import { useEffect, useMemo, useState, useId } from 'react';
import ChipFilter, { pass } from './ChipFilter';
import { ASSET_GROUPS, ACTIVITIES, excavationForSection, EXCAVATION_DUPLICATES } from '../utils/excavationGuide';
import { citeText, isUnofficialUrl, refTypeLabel } from '../utils/sources';
import { labelFor } from '../data/dropdownOptions';
import { labelForKey } from '../utils/clearanceEngine';

const GROUPS = [
  { id: 'water', title: 'Water excavation' },
  { id: 'gas', title: 'Gas excavation' },
  { id: 'sewer', title: 'Sewer excavation' },
  { id: 'electrical', title: 'Electrical excavation' },
  { id: 'telecom', title: 'Telecommunications excavation' },
  { id: 'stormwater', title: 'Stormwater excavation' },
  { id: 'building', title: 'Building & foundations' },
  { id: 'tree', title: 'Tree protection' },
  { id: 'other', title: 'Other asset protection' },
];
function groupFor(it) {
  if (it.activity === 'building_foundation' || it.assets.includes('foundation')) return 'building';
  if (it.activity === 'tree_protection' || it.assets.includes('tree')) return 'tree';
  if (it.assets.some(a=>a.startsWith('elec_'))) return 'electrical';
  return GROUPS.find(g=>it.assets.includes(g.id))?.id ?? 'other';
}
const assetText = it => it.assets.map(a=>labelFor(ASSET_GROUPS,a)).join(', ');
function GuideCard({id,title,number,collapsed,onToggle,children,alwaysVisible,summary}) {
  return <section className={'eg-card'+(collapsed?' eg-card--collapsed':'')} id={id}>
    <header className="eg-card__heading">
      <div className="eg-card__title"><span className="eg-card__number" aria-hidden="true">{number}</span><h3 id={id+'-heading'}>{title}</h3></div>
      <button type="button" className="btn btn--ghost btn--sm eg-card__toggle"
        aria-expanded={!collapsed} aria-controls={id+'-body'}
        aria-label={(collapsed?'Show ':'Hide ')+title} onClick={onToggle}>
        {collapsed?'Show':'Hide'} <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d={collapsed?'M4 6l4 4 4-4':'M4 10l4-4 4 4'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>
    </header>
    {collapsed && summary && <p className="eg-meta eg-card__collapsed-summary">{summary}</p>}
    <div id={id+'-body'} hidden={collapsed} aria-labelledby={id+'-heading'}>{children}</div>
    {alwaysVisible}
  </section>;
}
function RequirementRows({ items, sourceIndex, prefix, optional = false, onReference }) {
  return <div className="eg-rules">
    {items.map(it => {
      const ref = it.source && sourceIndex.get(it.source.id);
      return <article className="eg-rule" key={it.id}>
        <div className="eg-rule__head">
          <div><h4>{it.process}</h4><p className="eg-meta">{it.owner} · {assetText(it)} · {labelFor(ACTIVITIES,it.activity)}</p></div>
          <div className="eg-rule__value"><span className="eg-rule__label">Requirement</span><strong className="eg-requirement">{it.requirement || 'Not recorded'}</strong></div>
        </div>
        {it.notes && <p className="eg-notes">{it.notes}</p>}
        {it.flag && <p className="exc-flag" role="note">{it.flag}</p>}
        <div className="eg-meta">
          {ref ? <a href={`#${prefix}-ref-${ref}`} onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();onReference(ref);}}}>[{ref}] {it.clause || 'Clause not recorded'}</a> : 'No source recorded'}
          {optional && <span> · Applicability not established</span>}
        </div>
        {it.alsoListedAs?.length > 0 && <details className="eg-aliases">
          <summary>Also listed as ({it.alsoListedAs.length})</summary>
          <p>{it.alsoListedAs.join('; ')} — merged in the existing dataset.</p>
        </details>}
      </article>;
    })}
  </div>;
}

export default function ExcavationGuide({ proposedKey, existing, summary, depthContent, reportControls }) {
  const prefix = 'exc-' + useId().replace(/:/g,'');
  const [assetF,setAssetF] = useState(()=>new Set());
  const [ownerF,setOwnerF] = useState(()=>new Set());
  const [activity,setActivity] = useState('');
  const [active,setActive] = useState('key');
  const [collapsed,setCollapsed]=useState(()=>new Set());
  const [scrollTarget,setScrollTarget]=useState(null);
  const toggle=id=>setCollapsed(prev=>{const next=new Set(prev);if(next.has(id))next.delete(id);else next.add(id);return next;});
  const cardProps=id=>({id:prefix+'-'+id,number:String(nav.findIndex(n=>n.id===id)+1).padStart(2,'0'),collapsed:collapsed.has(id),onToggle:()=>toggle(id)});
  useEffect(()=>{
    if(scrollTarget)document.getElementById(prefix+'-'+scrollTarget.id)?.scrollIntoView({behavior:'smooth',block:'start'});
  },[prefix,scrollTarget]);
  const {relevant,other,missing,unverified} = useMemo(()=>excavationForSection(proposedKey,existing),[proposedKey,existing]);
  const counts = useMemo(()=>{
    const asset={},owner={},activity={};
    const add=(o,k)=>{o[k]=(o[k]??0)+1;};
    for(const it of relevant){it.assets.forEach(a=>add(asset,a));add(owner,it.owner);add(activity,it.activity);}
    return {asset,owner,activity};
  },[relevant]);
  const matches = it => (!assetF.size || it.assets.some(a=>assetF.has(a))) && pass(ownerF,it.owner) && (!activity || it.activity===activity);
  const shown=relevant.filter(matches);
  const hidden=relevant.filter(it=>!matches(it));
  const optionalBuildings=other.filter(it=>groupFor(it)==='building');
  const optionalOther=other.filter(it=>groupFor(it)!=='building');
  const sections=GROUPS.map(g=>({...g,items:shown.filter(it=>groupFor(it)===g.id)}))
    .filter(g=>g.items.length || (g.id==='building' && optionalBuildings.length));
  const filtersOn=!!(assetF.size+ownerF.size || activity);
  const merged=EXCAVATION_DUPLICATES.filter(d=>shown.some(it=>it.id===d.keptId)).length;
  const refs=[...new Map([...relevant,...other].filter(it=>it.source).map(it=>[it.source.id,it.source])).values()];
  const sourceIndex=new Map(refs.map((s,i)=>[s.id,i+1]));
  const nav=[{id:'key',title:'Key requirements'},{id:'depth',title:'Depth of cover'},...sections,
    ...((optionalOther.length||hidden.length)?[{id:'additional',title:'Additional references'}]:[]),{id:'references',title:'References'}];
  const ids=nav.map(n=>n.id).join('|');
  useEffect(()=>{
    const update=()=>{
      let current='key';
      for(const id of ids.split('|')){
        const el=document.getElementById(prefix+'-'+id);
        if(el && el.getBoundingClientRect().top<=130)current=id;
      }
      setActive(current);
    };
    update();window.addEventListener('scroll',update,{passive:true});
    return()=>window.removeEventListener('scroll',update);
  },[prefix,ids]);
  const jump=(id,target=id)=>{
    setActive(id);
    setCollapsed(prev=>{if(!prev.has(id))return prev;const next=new Set(prev);next.delete(id);return next;});
    setScrollTarget({id:target});
  };
  const rowProps={sourceIndex,prefix,onReference:ref=>jump('references','ref-'+ref)};
  return <div className="eg-layout" id={prefix+'-top'}>
    <main className="eg-content">
      <header className="eg-dashboard-head">
        <div className="eg-dashboard-head__top">
          <div><div className="eg-eyebrow">UNDERGROUND SERVICES · REFERENCE</div><h2 className="eg-title">Excavation guide</h2></div>
          <div className="eg-dashboard-actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={()=>setCollapsed(new Set())} disabled={!nav.some(n=>collapsed.has(n.id))}>Expand all</button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={()=>setCollapsed(new Set(nav.map(n=>n.id)))} disabled={nav.every(n=>collapsed.has(n.id))}>Collapse all</button>
          </div>
        </div>
        <p className="eg-dashboard-head__description">Preliminary reference for the selected interaction. Confirm current authority requirements, asset location and work method before construction.</p>
        <div className="eg-overview" aria-label="Guide overview">
          <div><span>Recorded requirements shown</span><strong>{shown.length}<small> / {relevant.length}</small></strong></div>
          <div><span>Excavation categories shown</span><strong>{sections.filter(g=>g.items.length>0).length}</strong></div>
          <div><span>Recorded excavation sources</span><strong>{refs.length}</strong></div>
        </div>
      </header>
      <GuideCard {...cardProps('key')} title="Key requirements"
        summary={shown.length+' applicable recorded requirements displayed'+(hidden.length?'; '+hidden.length+' hidden by filters':'')+'. Expand to view separation, activities and filters.'}
        alwaysVisible={<>
        {missing.length>0 && <p className="callout callout--warn">No excavation requirements recorded for <strong>{missing.map(g=>labelFor(ASSET_GROUPS,g)).join(', ')}</strong>. {missing.includes('stormwater')?'Building and foundation guidance for stormwater is available as additional reference where recorded. ':''}Confirm the method with the asset owner or council.</p>}
        {unverified.length>0 && <p className="callout callout--warn">No excavation requirements recorded for <strong>{[...new Set(unverified.map(u=>u.owner.name))].join(', ')}</strong>. Other owners' requirements for the same asset type are shown for reference only. Confirm the actual owner's requirements.</p>}

        </>}>
        {summary}
        <div className="eg-activity">
          <label htmlFor={prefix+'-activity'}>Construction activity</label>
          <select id={prefix+'-activity'} value={activity} onChange={e=>setActivity(e.target.value)}>
            <option value="">All applicable activities</option>
            {ACTIVITIES.filter(o=>counts.activity[o.value]).map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        {relevant.length>0 && <section className="eg-visible-filters" aria-label="Filter excavation requirements">
          <div className="eg-visible-filters__head">
            <h4>Filter by asset and authority</h4>
            <button type="button" className="btn btn--ghost btn--sm" disabled={!filtersOn} onClick={()=>{setAssetF(new Set());setOwnerF(new Set());setActivity('');}}>Clear filters</button>
          </div>
          <p className="eg-meta">Select an asset or authority to narrow the requirements below.</p>
          <div className="filters">
            <ChipFilter label="Asset" selected={assetF} onChange={setAssetF} counts={counts.asset} options={ASSET_GROUPS.filter(o=>counts.asset[o.value])}/>
            <ChipFilter label="Owner" selected={ownerF} onChange={setOwnerF} counts={counts.owner} options={Object.keys(counts.owner).sort().map(o=>({value:o,label:o}))}/>
          </div>
        </section>}
        <p className="eg-meta" role="status">{shown.length} applicable recorded {shown.length===1?'requirement':'requirements'} displayed{hidden.length?'; '+hidden.length+' hidden by filters':''}. {merged>0?merged+' repeated dataset rows merged.':''}</p>
        {relevant.length>0 && shown.length===0 && <p className="callout">No requirements match these filters.</p>}
      </GuideCard>
      <GuideCard {...cardProps('depth')} title="Nominal depth of cover">
        <p className="eg-meta">Published nominal values for proposed and existing assets, not measured site depths.</p>
        {depthContent}
      </GuideCard>
      {sections.map(g=><GuideCard {...cardProps(g.id)} key={g.id} title={g.title}
        summary={g.items.length+' applicable recorded requirements'+(g.id==='building'&&optionalBuildings.length?'; '+optionalBuildings.length+' additional references':'')}>
        {g.items.length>0 && <RequirementRows items={g.items} {...rowProps}/>}
        {g.id==='building' && optionalBuildings.length>0 && <details className="eg-additional">
          <summary>Additional building and foundation references ({optionalBuildings.length})</summary>
          <p className="eg-meta">Reference only — not established as applicable to this interaction.</p>
          <RequirementRows items={optionalBuildings} optional {...rowProps}/>
        </details>}
      </GuideCard>)}
      {(optionalOther.length>0 || hidden.length>0) && <GuideCard {...cardProps('additional')} title="Special conditions / additional references">
        {hidden.length>0 && <details className="eg-additional"><summary>Requirements hidden by filters ({hidden.length})</summary><RequirementRows items={hidden} {...rowProps}/></details>}
        {optionalOther.length>0 && <details className="eg-additional"><summary>Other references ({optionalOther.length})</summary><p className="eg-meta">Proposed asset guidance, other owners or other activities. Applicability must be checked before use.</p><RequirementRows items={optionalOther} optional {...rowProps}/></details>}
      </GuideCard>}
      <GuideCard {...cardProps('references')} title="References" summary={refs.length+' recorded excavation source documents'}>
        <p className="eg-meta">Excavation documents listed once; individual requirements retain their clause and source number. Separation and depth citations remain in their respective sections.</p>
        {refs.length===0 && <p>No excavation source documents recorded.</p>}
        <ol className="eg-ref-list">{refs.map((src,i)=><li id={prefix+'-ref-'+(i+1)} key={src.id}>
          {src.url?<a href={src.url} target="_blank" rel="noreferrer">{citeText(src)}</a>:citeText(src)}
          <span className="eg-meta"> — {refTypeLabel(src.reference_type)}</span>
          {!src.url && <span className="src-warn"> · no link recorded</span>}
          {isUnofficialUrl(src.url) && <span className="src-warn"> · unofficial link — verify against owner source</span>}
        </li>)}</ol>
      </GuideCard>
    </main>
    <aside className="eg-sidebar" aria-label="Excavation guide navigation">
      {reportControls && <div className="eg-side-card">
        <h3>Sections ({reportControls.annotations.length})</h3>
        <div className="eg-section-list">{reportControls.annotations.map((a,i)=><button key={a.id} type="button" aria-current={a.id===reportControls.selectedId?'true':undefined} onClick={()=>reportControls.onSelect(a)}>{i+1} · {labelForKey(a.proposed_key)}</button>)}</div>
        <button className="btn btn--primary btn--download" type="button" disabled={reportControls.exporting || !reportControls.annotations.length} onClick={reportControls.onDownload}>{reportControls.exporting?'Generating PDF…':'↓ Download report'}</button>
      </div>}
      <nav className="eg-side-card eg-nav" aria-label="On this page">
        <h3>On this page</h3>
        {nav.map((n,i)=><button type="button" key={n.id} className={active===n.id?'eg-nav--active':''} aria-current={active===n.id?'location':undefined} onClick={()=>jump(n.id)}><span className="eg-nav__number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><span>{n.title}</span></button>)}
        <button type="button" className="eg-back-top" onClick={()=>document.getElementById(prefix+'-top')?.scrollIntoView({behavior:'smooth',block:'start'})}>↑ Back to top</button>
      </nav>
    </aside>
  </div>;
}
