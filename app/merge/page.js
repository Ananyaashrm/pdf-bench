'use client';

import { useState, useCallback, useRef } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DropZone from '@/components/DropZone';
import { mergePDFs, downloadBytes } from '@/lib/pdfUtils';
import { renderPageThumbnail } from '@/lib/renderThumbnail';

export default function MergePage() {
  const [files, setFiles] = useState([]); // [{name, buffer, thumb, error}]
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const dragItem = useRef(null);
  const dragOver = useRef(null);

  const handleFiles = useCallback(async (incoming) => {
    const pdfs = incoming.filter((f) => f.type === 'application/pdf');
    if (pdfs.length !== incoming.length) {
      setError('Some files were skipped — only PDF files are accepted.');
    } else {
      setError('');
    }

    const newEntries = await Promise.all(
      pdfs.map(async (file) => {
        try {
          const buffer = await file.arrayBuffer();
          const thumb = await renderPageThumbnail(buffer, 1, 0.35);
          return { name: file.name, buffer, thumb, error: null };
        } catch (e) {
          return { name: file.name, buffer: null, thumb: null, error: 'Could not read this PDF.' };
        }
      })
    );

    setFiles((prev) => [...prev, ...newEntries]);
  }, []);

  function removeFile(idx) {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setSuccess(false);
  }

  /* Drag-to-reorder */
  function onDragStart(idx) { dragItem.current = idx; }
  function onDragEnter(idx) { dragOver.current = idx; }
  function onDragEnd() {
    const from = dragItem.current;
    const to = dragOver.current;
    if (from === null || to === null || from === to) return;
    setFiles((prev) => {
      const arr = [...prev];
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      return arr;
    });
    dragItem.current = null;
    dragOver.current = null;
  }

  async function handleMerge() {
    const valid = files.filter((f) => !f.error && f.buffer);
    if (valid.length < 2) {
      setError('Please add at least 2 valid PDF files to merge.');
      return;
    }
    setProcessing(true);
    setError('');
    setSuccess(false);
    try {
      const bytes = await mergePDFs(valid.map((f) => f.buffer));
      downloadBytes(bytes, 'merged.pdf');
      setSuccess(true);
    } catch (e) {
      setError('Merge failed: ' + (e.message || 'Unknown error'));
    } finally {
      setProcessing(false);
    }
  }

  return (
    <>
      <Header />
      <main style={{ flex: 1, maxWidth: '900px', margin: '0 auto', padding: '2rem 1.5rem', width: '100%' }}>
        {/* Page title */}
        <div style={{ marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '1.75rem' }}>🔗</span>
            <h1 style={{ fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
              Merge PDFs
            </h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9375rem' }}>
            Upload multiple PDFs, drag to reorder, then merge into a single file.
          </p>
        </div>

        {/* Drop zone */}
        <DropZone
          onFiles={handleFiles}
          multiple
          accept="application/pdf"
          label="Drop PDF files here or click to browse"
          sublabel="You can add more files after the initial upload"
        />

        {/* Error */}
        {error && <div className="alert-error" style={{ marginTop: '1rem' }}>{error}</div>}

        {/* File list */}
        {files.length > 0 && (
          <div style={{ marginTop: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h2 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', margin: 0 }}>
                {files.length} file{files.length !== 1 ? 's' : ''} — drag to reorder
              </h2>
              <button
                className="btn-outline"
                style={{ fontSize: '0.8125rem', padding: '0.35rem 0.875rem' }}
                onClick={() => { setFiles([]); setSuccess(false); setError(''); }}
              >
                Clear all
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.875rem' }}>
              {files.map((f, idx) => (
                <div
                  key={idx}
                  draggable
                  onDragStart={() => onDragStart(idx)}
                  onDragEnter={() => onDragEnter(idx)}
                  onDragEnd={onDragEnd}
                  onDragOver={(e) => e.preventDefault()}
                  className="thumb-card"
                  style={{
                    cursor: 'grab',
                    position: 'relative',
                    opacity: f.error ? 0.5 : 1,
                  }}
                >
                  {/* Thumbnail */}
                  <div
                    style={{
                      backgroundColor: '#f8fafc',
                      aspectRatio: '3/4',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    {f.thumb ? (
                      <img src={f.thumb} alt={`Page 1 of ${f.name}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    ) : (
                      <span style={{ fontSize: '2rem' }}>{f.error ? '❌' : '⏳'}</span>
                    )}
                  </div>

                  {/* File name */}
                  <div style={{ padding: '0.5rem', borderTop: '1px solid var(--border)' }}>
                    <p style={{
                      fontSize: '0.7rem',
                      color: 'var(--text-secondary)',
                      margin: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontWeight: 500,
                    }}>
                      {idx + 1}. {f.name}
                    </p>
                    {f.error && <p style={{ fontSize: '0.65rem', color: '#ef4444', margin: '0.25rem 0 0' }}>{f.error}</p>}
                  </div>

                  {/* Remove button */}
                  <button
                    onClick={() => removeFile(idx)}
                    aria-label={`Remove ${f.name}`}
                    style={{
                      position: 'absolute',
                      top: '0.35rem',
                      right: '0.35rem',
                      width: '1.4rem',
                      height: '1.4rem',
                      borderRadius: '50%',
                      backgroundColor: '#ef4444',
                      color: '#fff',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      lineHeight: 1,
                      opacity: 0.9,
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        {files.length > 0 && (
          <div style={{ marginTop: '1.75rem', display: 'flex', gap: '0.875rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="btn-accent" onClick={handleMerge} disabled={processing || files.filter(f => !f.error).length < 2}>
              {processing ? (
                <><span className="spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }} /> Merging…</>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  Merge &amp; Download
                </>
              )}
            </button>
            {success && (
              <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.9rem' }}>
                ✅ merged.pdf downloaded!
              </span>
            )}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
