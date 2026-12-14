import { useEffect, useMemo, useRef, useState } from 'react';
import PlanViewer from '../components/PlanViewer';
import AssetNoteForm from '../components/AssetNoteForm';
import ClearanceResults from '../components/ClearanceResults';
import { SectionDiagram, seedAssets } from '../components/SectionView';
import PlanSidePanel from '../components/PlanSidePanel';
import {
  listAnnotations,
  saveAnnotation,
  deleteAnnotation,
} from '../services/annotationsService';
import { assessSection } from '../utils/clearanceEngine';
import { generateReport, svgElementToPng } from '../utils/pdfExport';

export default function PlanReviewPage({ plan, onBack }) {
  const [annotations, setAnnotations] = useState([]);
  const [pending, setPending] = useState(null); // { rect, page } awaiting form
  const [saving, setSaving] = useState(false);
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
      .then(setAnnotations)
      .catch((e) => setError(e.message ?? String(e)));
  }, [plan.id]);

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
          next[a.id] = seedAssets(a.proposed_key, a.existing ?? []);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [annotations]);

  async function handleSaveNote(fields) {
    setSaving(true);
    setError(null);
    try {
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
      setError(`Could not save note: ${e.message ?? e}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(a) {
    try {
      await deleteAnnotation(a.id);
      setAnnotations((list) => list.filter((x) => x.id !== a.id));
      if (selected?.id === a.id) setSelected(null);
    } catch (e) {
      setError(`Could not delete note: ${e.message ?? e}`);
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

      {error && <div className="banner banner--error">{error}</div>}

      <div className="review__layout">
        <div className="review__viewer">
          <PlanViewer
            plan={plan}
            annotations={annotations}
            selectedId={selected?.id}
            onSelectAnnotation={setSelected}
            onHighlightDrawn={(points, page) => setPending({ points, page })}
            riskById={riskById}
            onImageReady={setPlanImgSrc}
            mode={mode}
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
                onDelete={handleDelete}
                riskById={riskById}
                sectionAssets={selected ? sectionAssets[selected.id] : undefined}
                onStartHighlight={() => setMode('highlight')}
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
            <ClearanceResults
              group={selected}
              sectionAssets={sectionAssets[selected.id]}
              onSectionAssetsChange={(next) =>
                setSectionAssets((prev) => ({ ...prev, [selected.id]: next }))
              }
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

      {pending && (
        <AssetNoteForm
          saving={saving}
          onSave={handleSaveNote}
          onCancel={() => { setPending(null); setMeasureReq(null); }}
          hidden={!!measureReq}
          onRequestMeasure={(done) => setMeasureReq({
            onResult: (m) => { done(m); setMeasureReq(null); },
            onCancel: () => setMeasureReq(null),
          })}
        />
      )}
    </div>
  );
}
