import { useRef, useState } from 'react';
import { uploadPlan } from '../services/plansService';

const ACCEPTED = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];

export default function UploadPlan({ onUploaded }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);

  async function handleFile(file) {
    if (!file) return;

    if (!ACCEPTED.includes(file.type)) {
      setError('Upload a PDF or image plan (PDF, PNG, JPG, WEBP).');
      return;
    }

    setError(null);
    setBusy(true);

    try {
      const plan = await uploadPlan(file);
      onUploaded(plan);
      
    } catch (e) {
      setError(`Upload failed: ${e.message ?? e}`);

    } finally {
      setBusy(false);
    }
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
        onChange={(e) => handleFile(e.target.files?.[0])}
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
    </div>
  );
}
