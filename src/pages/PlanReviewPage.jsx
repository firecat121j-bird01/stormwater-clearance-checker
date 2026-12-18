import { useEffect, useMemo, useRef, useState } from 'react';
import PlanViewer from '../components/PlanViewer';
import AssetNoteForm from '../components/AssetNoteForm';
import ClearanceResults from '../components/ClearanceResults';
import { SectionDiagram, seedAssets } from '../components/SectionView';
import PlanSidePanel from '../components/PlanSidePanel';
import {
  listAnnotations,
  saveAnnotation,
  updateAnnotation,
  deleteAnnotation,
  saveLocalPlacements,
} from '../services/annotationsService';
import { assessSection, labelForKey } from '../utils/clearanceEngine';
import { generateReport, svgElementToPng } from '../utils/pdfExport';

// Existing placements use row indexes. When asset identity or geometry changes,
 // reseed rather than accidentally attaching an old placement to a different asset.
function placementSignature(a) {
  return JSON.stringify([a.proposed_key,a.proposed_authority??null,
    (a.existing??[]).map(e=>[e.existing_key,e.existing_authority??null,e.orientation??'parallel',e.position??'unspecified',
      Number(e.skew_angle_deg)||null,
      e.existing_key==='tree'?[e.tree?.dbh_mm??'',e.tree?.drb_mm??''].map(String):null,
      e.existing_key==='foundation'?[e.foundation?.width_mm??'',e.foundation?.depth_mm??'',e.foundation?.angle_deg??''].map(String):null])]);
}
function DeleteSectionDialog({section,number,busy,error,onCancel,onConfirm}) {
  const ref=useRef(null);
  useEffect(()=>{
    const dialog=ref.current;
    if(dialog&&!dialog.open)dialog.showModal();
    return ()=>{if(dialog?.open)dialog.close();};
  },[]);
  return <dialog ref={ref} className="section-delete-dialog" aria-labelledby="delete-section-title" aria-describedby="delete-section-description"
    onCancel={e=>{e.preventDefault();if(!busy)onCancel();}}>
    <h2 id="delete-section-title">Delete section {number}?</h2>
    <p className="section-delete-asset">{labelForKey(section.proposed_key)}</p>
    <p id="delete-section-description">This permanently removes this highlight, its saved assessment inputs, measurements and associated results. The original drawing and other sections will remain unchanged.</p>
    <p className="section-delete-note">Previously downloaded PDF files are not removed.</p>
    {error&&<p className="section-action-error" role="alert">{error}</p>}
    <div className="section-delete-actions">
      <button type="button" autoFocus className="btn btn--ghost" disabled={busy} onClick={onCancel}>Cancel</button>
      <button type="button" className="btn btn--danger" disabled={busy} onClick={onConfirm}>{busy?'Deleting…':'Delete section'}</button>
    </div>
  </dialog>;
}
export default function PlanReviewPage({ plan, onBack, readOnly = false, annotationId = null }) {
  const [annotations, setAnnotations] = useState([]);
  const [pending, setPending] = useState(null); // { rect, page } awaiting form
  const [saving, setSaving] = useState(false);
  const [editing,setEditing]=useState(null);
  const [deleteTarget,setDeleteTarget]=useState(null);
  const [deleting,setDeleting]=useState(false);
  const [actionError,setActionError]=useState(null);
  const actionLock=useRef(false);
  const [ownerSaving, setOwnerSaving] = useState(null);
  const [ownerErrors, setOwnerErrors] = useState({});
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);
  const [planImgSrc, setPlanImgSrc] = useState(null);
  // Section-view placements per annotation, held here so they survive tab and
  // section switches and so every section can be drawn for the PDF.
  const [sectionAssets, setSectionAssets] = useState({});
  const [exporting, setExporting] = useState(false);
  // Drawing mode lives here so the side panel's "Start highlight" can set it.
  const [mode, setMode] = useState('pan');
  // The side panel can be collapsed to give the drawing the full width.
  const [panelOpen, setPanelOpen] = useState(true);
  const fullResultsRef = useRef(null);
  // The note form asked for a measurement on the plan: the form hides while
  // the engineer clicks two points, then gets the value back.
  const [measureReq, setMeasureReq] = useState(null);
  // Jump the viewer to a section (new object each time).
  const [focusReq, setFocusReq] = useState(null);
  const focusOn = (a) => setFocusReq({ annotation: a });

  useEffect(() => {
    listAnnotations(plan.id)
      .then(rows=>{setAnnotations(rows);if(annotationId){const a=rows.find(a=>a.id===annotationId);if(a){setSelected(a);focusOn(a);}}})
      .catch((e) => setError(e.message ?? String(e)));
  }, [plan.id, annotationId]);

  // Worst risk per highlight, for the box colour and saved-notes badges.
  // Includes authority rules and any clashes drawn in the section view.
  const riskById = useMemo(() => {
    const out = {};
    for (const a of annotations) {
      out[a.id] = assessSection(a, sectionAssets[a.id]).worst;
    }
    return out;
  }, [annotations, sectionAssets]);

  // Seed placements for any section that doesn't have them yet. Existing
  // entries are left untouched so user input is never lost.
  useEffect(() => {
    setSectionAssets((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const a of annotations) {
        if (!next[a.id]) {
          next[a.id] = a.local_placements ?? seedAssets(a.proposed_key, a.existing ?? []);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [annotations]);

  function startEdit(a) {
    if(readOnly||pending||editing||deleteTarget||actionLock.current)return;
    setActionError(null);setError(null);setMode('pan');setSelected(a);focusOn(a);setEditing(a);
  }
  function requestDelete(a) {
    if(readOnly||pending||editing||deleteTarget||actionLock.current)return;
    setActionError(null);setDeleteTarget(a);
  }
  async function handleSaveNote(fields) {
    if(readOnly || (!pending&&!editing) || actionLock.current) return;
    actionLock.current=true;
    setSaving(true);
    setError(null);
    setActionError(null);
    try {
      if(editing){
        const changed=placementSignature(editing)!==placementSignature({...editing,...fields});
        const placements=changed?seedAssets(fields.proposed_key,fields.existing):undefined;
        const updated=await updateAnnotation(editing,fields,placements);
        setAnnotations(list=>list.map(a=>a.id===updated.id?updated:a));
        if(changed)setSectionAssets(prev=>({...prev,[updated.id]:placements}));
        setOwnerErrors(prev => ({ ...prev, [updated.id]: null }));
        setSelected(updated);setEditing(null);setMeasureReq(null);setMode('pan');
        return;
      }
      const points = pending.points ?? null;
      // Bounding rect derived from the polygon (used for PDF cropping etc.).
      const rect = points
        ? (() => {
            const xs = points.map((p) => p.x);
            const ys = points.map((p) => p.y);
            const x = Math.min(...xs), y = Math.min(...ys);
            return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
          })()
        : pending.rect;
      const row = await saveAnnotation({
        plan_id: plan.id,
        points,
        rect,
        page: pending.page,
        ...fields, // proposed_type, proposed_key, existing[], note
      });
      setAnnotations((list) => [...list, row]);
      setSelected(row);
      setPending(null);
      setMeasureReq(null);
      setMode('pan'); // one highlight per "Start highlight"; the new section is selected
    } catch (e) {
      setActionError(`Could not save section: ${e.message ?? e}`);
    } finally {
      actionLock.current=false;
      setSaving(false);
    }
  }

  async function confirmDelete() {
    const a=deleteTarget;
    if(readOnly||!a||actionLock.current)return;
    actionLock.current=true;
    setDeleting(true);setActionError(null);
    try {
      await deleteAnnotation(a.id,plan.id);
      setAnnotations(list=>list.filter(x=>x.id!==a.id));
      setSelected(old=>old?.id===a.id?null:old);
      setSectionAssets(prev=>{const next={...prev};delete next[a.id];return next;});
      setDeleteTarget(null);
    } catch(e) {
      setActionError(`Could not delete section: ${e.message??e}`);
    } finally {
      actionLock.current=false;setDeleting(false);
    }
  }

  async function handleDownloadReport() {
    if (!annotations.length) return;
    setExporting(true);
    setError(null);
    try {
      // The Section View SVG is only in the DOM for the currently-selected
      // section; rasterise it and key it to that annotation. Other sections'
      // clearance tables and references are still included in full.
      // Every section has a hidden diagram mounted, so all of them can be
      // rasterised for the report regardless of which one is on screen.
      const sectionImages = {};
      for (const a of annotations) {
        const el = document.getElementById(`section-view-svg-export-${a.id}`);
        if (!el) continue;
        try {
          sectionImages[a.id] = await svgElementToPng(el, 2);
        } catch { /* a section without placements is simply omitted */ }
      }
      await generateReport({
        plan,
        annotations,
        planImgSrc,
        sectionImages,
        sectionAssets,
      });
    } catch (e) {
      setError(`Could not generate report: ${e.message ?? e}`);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="review">
      <header className="review__bar">
        <button className="btn btn--ghost" onClick={onBack}>
          ← Plans
        </button>
        <h2 className="review__title">{plan.name}</h2>
      </header>

      {plan.revision && <p className="callout">{plan.project_name} · {plan.drawing_name} · Rev {plan.revision}</p>}
      {readOnly && <p className="callout callout--warn">Historical drawing — read-only saved inputs. Results and reports are recalculated using the current reference data; recheck new revisions independently.</p>}
      {error && <div className="banner banner--error">{error}</div>}

      <div className="review__layout">
        <div className="review__viewer">
          <PlanViewer
            plan={plan}
            annotations={annotations}
            selectedId={selected?.id}
            onSelectAnnotation={setSelected}
            onHighlightDrawn={(points, page) => { if(!readOnly&&!editing&&!deleteTarget&&!pending){setActionError(null);setPending({points,page});setMode('pan');} }}
            riskById={riskById}
            onImageReady={setPlanImgSrc}
            readOnly={readOnly}
            mode={readOnly?'pan':mode}
            onModeChange={setMode}
            layoutKey={panelOpen}
            pendingPoints={pending?.points}
            measureRequest={measureReq}
            focusRequest={focusReq}
            toolbarExtra={(
              <button
                type="button"
                className="zc-btn zc-btn--text panel-toggle"
                onClick={() => setPanelOpen((o) => !o)}
                aria-expanded={panelOpen}
                title={panelOpen ? 'Hide the sections panel for a full-width drawing' : 'Show the sections panel'}
              >
                {panelOpen ? 'Hide panel ⟩' : `⟨ Sections (${annotations.length})`}
              </button>
            )}
            aside={panelOpen ? (
              <PlanSidePanel
                annotations={annotations}
                selected={selected}
                onSelect={(a) => { setSelected(a); focusOn(a); }}
                onFocus={focusOn}
                plan={plan}
                onDelete={readOnly?undefined:requestDelete}
                onEdit={readOnly?undefined:startEdit}
                riskById={riskById}
                sectionAssets={selected ? sectionAssets[selected.id] : undefined}
                onStartHighlight={readOnly||editing||pending||deleteTarget?undefined:()=>setMode('highlight')}
                highlighting={mode === 'highlight'}
                onDownload={handleDownloadReport}
                exporting={exporting}
                onShowFull={() => fullResultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              />
            ) : null}
          />
        </div>

        {/* Full results for the selected section: tables, filters, excavation
            guide and section view need the full width. */}
        {selected && (
          <div className="review__results" ref={fullResultsRef}>
            {ownerSaving === selected.id && <p role="status">Saving authority…</p>}
            {ownerErrors[selected.id] && <p role="alert" className="callout callout--warn">
              Authority change is temporary. Results and reports use this selection until you leave the plan.
              {' '}{ownerErrors[selected.id]}
            </p>}
            <ClearanceResults
              key={selected.id}
              ownerDisabled={ownerSaving !== null || !!editing || !!pending || !!deleteTarget}
              group={selected}
              reportControls={{annotations,selectedId:selected.id,onSelect:a=>{setSelected(a);focusOn(a);},onDownload:handleDownloadReport,exporting}}
              referenceOnly={readOnly}
              onOwnerChange={readOnly ? undefined : async (i, owner) => {
                // Owner changes the rules, not the section geometry: keep placements.
                const existing = (selected.existing ?? []).map((e, j) => (j === i ? { ...e, existing_authority: owner } : e));
                if (actionLock.current) return;
                actionLock.current = true;
                const next = { ...selected, existing };
                setOwnerSaving(selected.id);
                setOwnerErrors(prev => ({ ...prev, [selected.id]: null }));
                // Reassess immediately, including the sidebar and report diagrams.
                setAnnotations(list => list.map(a => a.id === next.id ? next : a));
                setSelected(next);
                try {
                  const updated = await updateAnnotation(selected, next, undefined);
                  if (updated?.existing?.[i]?.existing_authority !== owner) {
                    throw new Error('The saved section did not retain the selected authority.');
                  }
                  setAnnotations(list => list.map(a => a.id === updated.id ? updated : a));
                  setSelected(current => current?.id === updated.id ? updated : current);
                } catch (e) {
                  setOwnerErrors(prev => ({ ...prev, [next.id]: e.message || 'Save failed.' }));
                } finally {
                  actionLock.current = false;
                  setOwnerSaving(null);
                }
              }}
              sectionAssets={sectionAssets[selected.id]}
              onSectionAssetsChange={next=>{
                if(readOnly)return;
                setSectionAssets(prev=>({...prev,[selected.id]:next}));
                saveLocalPlacements(selected.id,next).catch(e=>setError('Could not save section placements: '+e.message));
              }}
            />
          </div>
        )}
      </div>

      {/* Off-screen diagrams: one per section, so the PDF can embed them all. */}
      <div className="sv-export-pool" aria-hidden="true">
        {annotations.map((a) => (
          <SectionDiagram
            key={a.id}
            annotation={a}
            assets={sectionAssets[a.id] ?? []}
            svgId={`section-view-svg-export-${a.id}`}
          />
        ))}
      </div>

      {(pending||editing) && (
        <AssetNoteForm
          key={editing?.id??'new-section'}
          initialAnnotation={editing}
          error={actionError}
          saving={saving}
          onSave={handleSaveNote}
          onCancel={() => { if(!actionLock.current){setPending(null);setEditing(null);setMeasureReq(null);setActionError(null);setMode(editing?'pan':'highlight');} }}
          hidden={!!measureReq}
          onRequestMeasure={(done) => {if(!actionLock.current)setMeasureReq({
            onResult: (m) => { done(m); setMeasureReq(null); },
            onCancel: () => setMeasureReq(null),
          });}}
        />
      )}
      {deleteTarget && <DeleteSectionDialog section={deleteTarget}
        number={annotations.findIndex(a=>a.id===deleteTarget.id)+1}
        busy={deleting} error={actionError}
        onCancel={()=>{if(!actionLock.current){setDeleteTarget(null);setActionError(null);}}}
        onConfirm={confirmDelete}/>}

    </div>
  );
}
