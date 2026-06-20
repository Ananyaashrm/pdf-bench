'use client';

import { useState, useCallback, useRef } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DropZone from '@/components/DropZone';
import { reorderPDF, downloadBytes, countPages } from '@/lib/pdfUtils';
import { renderAllThumbnails } from '@/lib/renderThumbnail';

export default function ReorderPage() {
  const [pdfBuffer, setPdfBuffer] = useState(null);
  const [fileName, setFileName]   = useState('');
  const [pages, setPages]         = useState([]); // [{origIdx, thumb}]
  const [loading, setLoading]     = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState(false);
  const dragItem = useRef(null);
  const dragOver = useRef(null);

  const handleFile = useCallback(async (files) => {
    const file = files[0];
    if (!file || file.type !== 'application/pdf') { setError('Please upload a valid PDF.'); return; }
    setError(''); setLoading(true); setLoadProgress(0); setPages([]); setSuccess(false);
    try {
      const buffer = await file.arrayBuffer();
      setPdfBuffer(buffer);
      setFileName(file.name);
      await countPages(buffer);
      const thumbs = await renderAllThumbnails(buffer, 0.35, (i, t) => setLoadProgress(Math.round((i / t) * 100)));
      setPages(thumbs.map((thumb, i) => ({ origIdx: i, thumb, id: crypto.randomUUID() })));
    } catch (e) {
      setError('Could not read PDF: ' + (e.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  /* Drag-to-reorder within the grid */
  function onDragStart(idx) { dragItem.current = idx; }
  function onDragEnter(idx) { dragOver.current = idx; }
  function onDragEnd() {
    const from = dragItem.current;
    const to   = dragOver.current;
    if (from === null || to === null || from === to) return;
    setPages((prev) => {
      const arr = [...prev];
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      return arr;
    });
    dragItem.current = null;
    dragOver.current = null;
    setSuccess(false);
  }

  function removePage(idx) {
    setPages((prev) => prev.filter((_, i) => i !== idx));
    setSuccess(false);
  }

  async function handleDownload() {
    if (pages.length === 0) { setError('No pages to save.'); return; }
    setProcessing(true); setError(''); setSuccess(false);
    try {
      const order = pages.map((p) => p.origIdx);
      const bytes = await reorderPDF(pdfBuffer, order);
      const base  = fileName.replace(/\.pdf$/i, '');
      downloadBytes(bytes, `${base}_reordered.pdf`);
      setSuccess(true);
    } catch (e) {
      setError('Failed: ' + (e.message || 'Unknown error'));
    } finally {
      setProcessing(false);
    }
  }

  return (
    <>
      <Header />
      <main style={{ flex: 1, maxWidth: '960px', margin: '0 auto', padding: '2rem 1.5rem', width: '100%' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '1.75rem' }}>↕️</span>
            <h1 style={{ fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
              Reorder / Remove Pages
            </h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9375rem' }}>
            Drag thumbnails to rearrange pages, click × to delete, then download the result.
          </p>
        </div>

        {!pdfBuffer && (
          <DropZone onFiles={handleFile} accept="application/pdf" label="Drop a PDF file here or click to browse" sublabel="One file at a time" />
        )}

        {error && <div className="alert-error" style={{ marginTop: '1rem' }}>{error}</div>}

        {loading && (
          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <div className="spinner" style={{ width: '2rem', height: '2rem', borderWidth: '3px', margin: '0 auto 0.75rem' }} />
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Loading pages… {loadProgress}%</p>
          </div>
        )}

        {pages.length > 0 && (
          <>
            <div style={{ marginTop: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9375rem' }}>
                {pages.length} page{pages.length !== 1 ? 's' : ''} — drag to reorder
              </span>
              <button className="btn-outline" style={{ fontSize: '0.8125rem', padding: '0.35rem 0.875rem' }} onClick={() => { setPdfBuffer(null); setPages([]); setFileName(''); setError(''); setSuccess(false); }}>
                Upload different PDF
              </button>
            </div>

            {/* Draggable grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.875rem' }}>
              {pages.map((page, idx) => (
                <div
                  key={page.id}
                  draggable
                  onDragStart={() => onDragStart(idx)}
                  onDragEnter={() => onDragEnter(idx)}
                  onDragEnd={onDragEnd}
                  onDragOver={(e) => e.preventDefault()}
                  className="thumb-card"
                  style={{ cursor: 'grab', position: 'relative', userSelect: 'none' }}
                >
                  <div style={{ aspectRatio: '3/4', overflow: 'hidden', backgroundColor: '#f8fafc' }}>
                    <img src={page.thumb} alt={`Page ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} draggable={false} />
                  </div>
                  <div style={{ padding: '0.35rem', textAlign: 'center', borderTop: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>Page {idx + 1}</span>
                  </div>

                  {/* Remove button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); removePage(idx); }}
                    aria-label="Remove page"
                    style={{
                      position: 'absolute', top: '0.35rem', right: '0.35rem',
                      width: '1.4rem', height: '1.4rem', borderRadius: '50%',
                      backgroundColor: '#ef4444', color: '#fff',
                      border: 'none', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', fontWeight: 700, opacity: 0.9,
                      transition: 'opacity 0.15s',
                    }}
                  >
                    ×
                  </button>

                  {/* Drag handle indicator */}
                  <div style={{
                    position: 'absolute', top: '0.35rem', left: '0.35rem',
                    color: 'rgba(255,255,255,0.9)', fontSize: '0.7rem',
                    backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: '0.2rem',
                    padding: '0.1rem 0.25rem', lineHeight: 1.2,
                  }}>
                    ⠿
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.875rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="btn-accent" onClick={handleDownload} disabled={processing || pages.length === 0}>
                {processing
                  ? <><span className="spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }} /> Processing…</>
                  : <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    Save &amp; Download
                  </>
                }
              </button>
              {success && <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.9rem' }}>✅ File downloaded!</span>}
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
