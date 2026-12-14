import {useEffect,useMemo,useState} from 'react';
import UploadPlan from './UploadPlan';
import {listLocalChecks} from '../services/annotationsService';
import {labelForKey} from '../utils/clearanceEngine';
const plural=(n,s)=>n+' '+s+(n===1?'':'s');
const byRev=(a,b)=>(b.revision_order||1)-(a.revision_order||1)||b.created_at.localeCompare(a.created_at);
const fmt=iso=>new Date(iso).toLocaleDateString();
export default function ProjectLibrary({plans,onUploaded,onOpen,onDelete}) {
  const [query,setQuery]=useState('');
  const [projectId,setProjectId]=useState('');
  const [expanded,setExpanded]=useState({});
  const [checks,setChecks]=useState([]);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  const [showNew,setShowNew]=useState(false);
  const [newFields,setNewFields]=useState({projectName:'',projectNumber:'',drawingName:'',revision:'A'});
  const [revisionLabels,setRevisionLabels]=useState({});
  const [drawingName,setDrawingName]=useState('');
  const [confirmId,setConfirmId]=useState(null);
  useEffect(()=>{let live=true;setLoading(true);listLocalChecks().then(rows=>{if(live){setChecks(rows.sort((a,b)=>a.created_at.localeCompare(b.created_at)));setError('');}}).catch(e=>{if(live)setError('Could not load saved checks: '+e.message);}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[plans]);
  const projects=useMemo(()=>{
    const groups=new Map();
    for(const p of plans){
      const id=p.project_id||p.id;
      if(!groups.has(id))groups.set(id,{id,name:p.project_name||p.name,number:p.project_number||'',plans:[]});
      groups.get(id).plans.push(p);
    }
    return [...groups.values()].sort((a,b)=>b.plans[0].created_at.localeCompare(a.plans[0].created_at));
  },[plans]);
  const shown=projects.filter(p=>[p.name,p.number,...p.plans.map(x=>x.name)].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const selected=shown.find(p=>p.id===projectId)||shown[0];
  const drawings=useMemo(()=>{
    const groups=new Map();
    for(const p of selected?.plans||[]){
      const id=p.drawing_id||p.id;
      if(!groups.has(id))groups.set(id,{id,name:p.drawing_name||p.name,plans:[]});
      groups.get(id).plans.push(p);
    }
    return [...groups.values()].map(d=>({...d,plans:d.plans.sort(byRev)}));
  },[selected]);
  const checksFor=id=>checks.filter(a=>a.plan_id===id);
  const countText=n=>loading?'Loading checks…':error?'Saved checks unavailable':plural(n,'saved check');
  const handleUpload=p=>{setProjectId(p.project_id);setQuery('');onUploaded(p);setShowNew(false);};
  const safeOpen=(p,opts={})=>onOpen(p,{...opts,readOnly:plans.some(x=>x.drawing_id===p.drawing_id&&x.revision_order>p.revision_order)});
  return <section className="project-library" aria-label="Project history and revision management">
    <header className="pl-heading"><div><h2>Your projects</h2><p>Project history &amp; drawing revisions</p></div><button type="button" className="btn btn--ghost" onClick={()=>setShowNew(v=>!v)}>{showNew?'Cancel':'+ New project'}</button></header>
    <p className="pl-storage">Local testing library · Drawings and saved inputs are stored in this browser on this website only. Clearing site data removes them. Use non-confidential test drawings.</p>
    {error&&<p className="callout callout--warn">{error}</p>}
    {showNew&&<div className="pl-card pl-new">
      <h3>Create a project</h3>
      <div className="pl-fields">{[['projectName','Project name'],['projectNumber','Project number (optional)'],['drawingName','Drawing name'],['revision','Revision']].map(([k,l])=><label key={k}>{l}<input value={newFields[k]} onChange={e=>setNewFields(f=>({...f,[k]:e.target.value}))}/></label>)}</div>
      <UploadPlan compact metadata={newFields} disabled={!newFields.projectName.trim()||!newFields.drawingName.trim()||!newFields.revision.trim()} onUploaded={handleUpload} onOpenExisting={safeOpen} buttonLabel="Upload first drawing"/>
    </div>}
    <div className="pl-layout">
      <div className="pl-card">
        <h3>Project library</h3>
        <input type="search" className="pl-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by project name or number…" aria-label="Search projects"/>
        {shown.length===0&&<p className="pl-meta">{projects.length?'No projects match your search.':'Upload a plan above or create a named project.'}</p>}
        <div className="pl-projects">{shown.map(p=><button type="button" aria-pressed={selected?.id===p.id} className={'pl-project'+(selected?.id===p.id?' pl-project--active':'')} key={p.id} onClick={()=>setProjectId(p.id)}>
          <strong>{p.name}</strong>{p.number&&<span>{p.number}</span>}
          <span>{plural(p.plans.length,'drawing revision')} · {countText(p.plans.reduce((n,d)=>n+checksFor(d.id).length,0))}</span>
        </button>)}</div>
      </div>
      <div className="pl-card pl-history">
        <h3>{selected?.name||'Revision & assessment history'}</h3>
        {!selected&&<p className="pl-meta">Select a project to view its drawings and previous assessments.</p>}
        {drawings.map(d=>{
          const label=revisionLabels[d.id]??'';
          return <section className="pl-drawing" key={d.id}>
            <h4>{d.name}</h4>
            {d.plans.map((p,i)=>{
              const historical=i>0;const open=!!expanded[p.id];const saved=checksFor(p.id);
              return <div className={'pl-revision'+(historical?'':' pl-revision--latest')} key={p.id}>
                <div className="pl-revision__head"><div><strong>Rev {p.revision||'A'} · {historical?'Previous drawing':'Latest uploaded drawing'}</strong>
                  <p className="pl-meta">{p.name} · {fmt(p.created_at)}</p>
                  <p className={historical?'pl-meta':'pl-review'}>{countText(saved.length)}{historical?' · Historical record':' · '+(d.plans.length>1?'Independent checks required':'Current drawing')}</p></div>
                  <button className={'btn '+(historical?'btn--ghost':'btn--primary')} type="button" onClick={()=>historical?setExpanded(v=>({...v,[p.id]:!open})):safeOpen(p)}>{historical?(open?'Hide history':'View history'):'Open'}</button>
                </div>
                {!historical&&<button type="button" className="link-btn" onClick={()=>setExpanded(v=>({...v,[p.id]:!open}))}>{open?'Hide saved assessments':'View saved assessments'}</button>}
                {open&&<div className="pl-assessments">
                  <h4>Saved assessments — Rev {p.revision||'A'}</h4>
                  {!saved.length&&!loading&&!error&&<p className="pl-meta">No saved checks for this revision.</p>}
                  {saved.map((a,j)=><div className="pl-assessment" key={a.id}><div><strong>Section {String(j+1).padStart(2,'0')} — {labelForKey(a.proposed_key)}</strong><p className="pl-meta">{fmt(a.created_at)} · Saved inputs, current reference results on open</p></div><button type="button" className="btn btn--ghost" onClick={()=>safeOpen(p,{annotationId:a.id})}>View assessment</button></div>)}
                  {historical&&<button type="button" className="btn btn--ghost" onClick={()=>safeOpen(p)}>Open historical drawing</button>}
                  <a className="link-btn" href={p.url} download={p.name}>Download drawing</a>
                  {d.plans.length===1&&(confirmId===p.id?<div><p>Delete this drawing and its saved checks?</p><button className="btn btn--danger" type="button" onClick={()=>{onDelete(p);setConfirmId(null);}}>Delete</button> <button className="btn btn--ghost" type="button" onClick={()=>setConfirmId(null)}>Keep</button></div>:<button className="link-btn" type="button" onClick={()=>setConfirmId(p.id)}>Delete drawing…</button>)}
                </div>}
              </div>;
            })}
            <details className="pl-add-revision"><summary>+ Upload new revision</summary>
              <p className="pl-meta">A new drawing is saved independently; old checks are never copied forward.</p>
              <label>New revision label<input value={label} placeholder="e.g. B, C, 02" onChange={e=>setRevisionLabels(v=>({...v,[d.id]:e.target.value}))}/></label>
              <UploadPlan compact buttonLabel="Upload revision" disabled={!label.trim()} metadata={{projectId:selected.id,projectName:selected.name,projectNumber:selected.number,drawingId:d.id,drawingName:d.name,revision:label}} onUploaded={p=>{handleUpload(p);setRevisionLabels(v=>({...v,[d.id]:''}));}} onOpenExisting={safeOpen}/>
            </details>
            {d.plans.length>1&&<p className="callout callout--warn">Historical results are not valid for a new revision until rechecked. Saved inputs are retained; results and reports are recalculated using the currently bundled reference data, not archived source snapshots.</p>}
          </section>;
        })}
        {selected&&<details className="pl-add-revision"><summary>+ Add another drawing to this project</summary><label>Drawing name<input value={drawingName} onChange={e=>setDrawingName(e.target.value)}/></label><UploadPlan compact buttonLabel="Upload drawing" disabled={!drawingName.trim()} metadata={{projectId:selected.id,projectName:selected.name,projectNumber:selected.number,drawingName,revision:'A'}} onUploaded={p=>{handleUpload(p);setDrawingName('');}} onOpenExisting={safeOpen}/></details>}
      </div>
    </div>
  </section>;
}
