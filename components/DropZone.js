'use client';

import { useRef, useState } from 'react';

/**
 * DropZone — drag-and-drop / click-to-upload
 *
 * Props:
 *   onFiles(fileList)  — called with the chosen FileList/array
 *   accept             — MIME string, e.g. "application/pdf" or "image/*"
 *   multiple           — boolean
 *   label              — primary instruction text
 *   sublabel           — secondary hint text
 */
export default function DropZone({ onFiles, accept = 'application/pdf', multiple = false, label, sublabel }) {
  const inputRef = useRef(null);
  const [active, setActive] = useState(false);

  function handleDrop(e) {
    e.preventDefault();
    setActive(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) onFiles(files);
  }

  function handleChange(e) {
    const files = Array.from(e.target.files);
    if (files.length) onFiles(files);
    // Reset so re-selecting same file triggers onChange again
    e.target.value = '';
  }

  return (
    <div
      className={`dropzone${active ? ' active' : ''}`}
      style={{
        padding: '3rem 2rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.75rem',
        userSelect: 'none',
      }}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setActive(true); }}
      onDragLeave={() => setActive(false)}
      onDrop={handleDrop}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      aria-label="File upload zone"
    >
      {/* Upload icon */}
      <div
        style={{
          width: '3.5rem',
          height: '3.5rem',
          borderRadius: '50%',
          backgroundColor: 'var(--accent-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'transform 0.2s',
          transform: active ? 'scale(1.15)' : 'scale(1)',
        }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
      </div>

      <div style={{ textAlign: 'center' }}>
        <p style={{ fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
          {label || (multiple ? 'Drop files here or click to browse' : 'Drop a file here or click to browse')}
        </p>
        {sublabel && (
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            {sublabel}
          </p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        style={{ display: 'none' }}
        onChange={handleChange}
      />
    </div>
  );
}
