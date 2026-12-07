import { useEffect, useMemo, useState } from 'react';
import PlanViewer from '../components/PlanViewer';
import AssetNoteForm from '../components/AssetNoteForm';
import ClearanceResults from '../components/ClearanceResults';
import { SectionDiagram, seedAssets } from '../components/SectionView';
import SavedNotesPanel from '../components/SavedNotesPanel';
import {
  listAnnotations,
  saveAnnotation,
  deleteAnnotation,
} from '../services/annotationsService';
import { lookupClearance, riskForPair, worstLevel } from '../utils/clearanceEngine';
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

  useEffect(() => {
    listAnnotations(plan.id)
      .then(setAnnotations)
      .catch((e) => setError(e.message ?? String(e)));
  }, [plan.id]);

  // Worst risk per highlight, for the box colour and saved-notes badges.
  const riskById = useMemo(() => {
    const out = {};
    for (const a of annotations) {
      const existing = a.existing ?? [];
      const levels = existing.map((e) => {
        const c = lookupClearance(a.proposed_key, e.existing_key);
        return riskForPair(a.proposed_key, e.existing_key, c).level;
      });
      out[a.id] = levels.length ? worstLevel(levels) : 'low';
    }
    return out;
  }, [annotations]);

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
          />
        </div>

        <aside className="review__side">
          <ClearanceResults
            group={selected}
            sectionAssets={selected ? sectionAssets[selected.id] : undefined}
            onSectionAssetsChange={(next) =>
              selected && setSectionAssets((prev) => ({ ...prev, [selected.id]: next }))
            }
          />
          <div className="notes-col">
            <SavedNotesPanel
              annotations={annotations}
              selectedId={selected?.id}
              onSelect={setSelected}
              onDelete={handleDelete}
              riskById={riskById}
            />
            <button
              className="btn btn--primary btn--download"
              onClick={handleDownloadReport}
              disabled={!annotations.length || exporting}
              title={annotations.length ? 'Download a PDF report of all sections' : 'Add a section first'}
            >
              {exporting ? 'Generating PDF…' : '⬇ Download report (PDF)'}
            </button>
            {!annotations.length ? (
              <p className="notes-col__hint">Draw at least one section to enable the report.</p>
            ) : (
              <p className="notes-col__hint">
                Report includes all {annotations.length} section{annotations.length === 1 ? '' : 's'}, with each
                cross-section diagram that has been filled in.
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Off-screen diagrams: one per section, so the PDF can embed them all. */}
      <div className="sv-export-pool" aria-hidden="true">
        {annotations.map((a) => (
          <SectionDiagram
            key={a.id}
            proposedKey={a.proposed_key}
            assets={sectionAssets[a.id] ?? []}
            svgId={`section-view-svg-export-${a.id}`}
          />
        ))}
      </div>

      {pending && (
        <AssetNoteForm
          saving={saving}
          onSave={handleSaveNote}
          onCancel={() => setPending(null)}
        />
      )}
    </div>
  );
}
