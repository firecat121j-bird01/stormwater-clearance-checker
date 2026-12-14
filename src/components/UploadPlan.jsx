import { useRef, useState } from 'react';
import { uploadPlan, DuplicatePlanError } from '../services/plansService';

const ACCEPTED = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];

// Pop-up shown when a file with the same name has been uploaded before.
function DuplicateDialog({ existing, onOpen, onClose }) {
  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dup-title"
        onClick={(e) => e.stopPropagation()}>
        <h3 id="dup-title">This plan is already uploaded</h3>
        <p>
          You have a previous plan with the same name:
          <br /><strong>{existing.name}</strong>
          <span className="dialog__meta"> · uploaded {new Date(existing.created_at).toLocaleString()}</span>
        </p>
        <p className="dialog__hint">
          Open the existing plan to keep working on its sections. If this is a different
          plan, rename the file before uploading it.
        </p>
        <div className="dialog__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn--primary" autoFocus onClick={() => onOpen(existing)}>
            Open existing plan
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UploadPlan({ onUploaded, onOpenExisting, compact = false, metadata = null, buttonLabel = 'Upload a plan', disabled = false }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);
  const [duplicate, setDuplicate] = useState(null);

  async function handleFile(file) {
    if (!file || busy || disabled) return;

    if (!ACCEPTED.includes(file.type)) {
      setError('Upload a PDF or image plan (PDF, PNG, JPG, WEBP).');
      return;
    }

    setError(null);
    setBusy(true);

    try {
      const plan = await uploadPlan(file,metadata);
      onUploaded(plan);
      
    } catch (e) {
      if (e instanceof DuplicatePlanError) setDuplicate(e.existing);
      else setError(`Upload failed: ${e.message ?? e}`);

    } finally {
      setBusy(false);
    }
  }

  if (compact) {
    return (
      <div className={`workflow-choice__upload${dragOver ? ' workflow-choice__upload--over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files?.[0]); }}>
        <input ref={inputRef} type="file" accept={ACCEPTED.join(',')} hidden
          onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }} />
        <button type="button" className="btn btn--primary" disabled={busy || disabled}
          onClick={() => inputRef.current?.click()}>
          {busy ? 'Uploading plan…' : buttonLabel}
        </button>
        <span className="workflow-choice__file-hint">PDF, PNG, JPG or WEBP · or drag a file onto this card</span>
        {error && <p className="upload-zone__error" role="alert">{error}</p>}
        {duplicate && <DuplicateDialog existing={duplicate}
          onClose={() => setDuplicate(null)}
          onOpen={(plan) => { setDuplicate(null); onOpenExisting?.(plan); }} />}
      </div>
    );
  }

  return (
    <div
      className={`upload-zone ${dragOver ? 'upload-zone--over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFile(e.dataTransfer.files?.[0]);
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(',')}
        hidden
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = ''; // so picking the same file again still fires
        }}
      />
      <div className="upload-zone__glyph" aria-hidden="true">
        ⌖
      </div>
      <p className="upload-zone__title">
        {busy ? 'Uploading plan…' : 'Upload a plan'}
      </p>
      <p className="upload-zone__hint">
        Drop a BYDA / design plan here, or click to browse. PDF, PNG, JPG.
      </p>
      {error && <p className="upload-zone__error">{error}</p>}
      {duplicate && (
        // Clicks inside the pop-up must not re-open the file picker.
        <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <DuplicateDialog
            existing={duplicate}
            onClose={() => setDuplicate(null)}
            onOpen={(plan) => { setDuplicate(null); onOpenExisting?.(plan); }}
          />
        </div>
      )}
    </div>
  );
}
