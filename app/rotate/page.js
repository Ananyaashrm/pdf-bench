'use client';

import { useState, useCallback } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DropZone from '@/components/DropZone';
import { rotatePDF, downloadBytes, countPages } from '@/lib/pdfUtils';
import { renderAllThumbnails } from '@/lib/renderThumbnail';

const ROTATIONS = [
  { label: '90° CW', value: 90 },
  { label: '180°',   value: 180 },
  { label: '90° CCW', value: 270 },
];

export default function RotatePage() {
  const [pdfBuffer, setPdfBuffer] = useState(null);
  const [fileName, setFileName]   = useState('');
  const [thumbs, setThumbs]       = useState([]);
  const [pageCount, setPageCount] = useState(0);
  const [selected, setSelected]   = useState(new Set());
  const [rotation, setRotation]   = useState(90);
  const [loading, setLoading]     = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState(false);

  const handleFile = useCallback(async (files) => {
    const file = files[0];
    if (!file || file.type !== 'application/pdf') { setError('Please upload a valid PDF.'); return; }
    setError(''); setLoading(true); setLoadProgress(0); setThumbs([]); setSelected(new Set()); setSuccess(false);
    try {
      const buffer = await file.arrayBuffer();
      setPdfBuffer(buffer);
      setFileName(file.name);
      const count = await countPages(buffer);
      setPageCount(count);
      const rendered = await renderAllThumbnails(buffer, 0.35, (i, t) => setLoadProgress(Math.round((i / t) * 100)));
      setThumbs(rendered);
    } catch (e) {
      setError('Could not read PDF: ' + (e.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  function togglePage(idx) {
    setSelected((prev) => { const n = new Set(prev); n.has(idx) ? n.delete(idx) : n.add(idx); return n; });
    setSuccess(false);
  }
  function selectAll()  { setSelected(new Set(thumbs.map((_, i) => i))); }
  function clearSel()   { setSelected(new Set()); }

  async function handleRotate() {
    if (selected.size === 0) { setError('Select at least one page to rotate.'); return; }
    setProcessing(true); setError(''); setSuccess(false);
    try {
      const map = new Map();
      selected.forEach((idx) => map.set(idx, rotation));
      const bytes = await rotatePDF(pdfBuffer, map);
      const base = fileName.replace(/\.pdf$/i, '');
      downloadBytes(bytes, `${base}_rotated.pdf`);
      setSuccess(true);
    } catch (e) {
      setError('Rotate failed: ' + (e.message || 'Unknown error'));
    } finally {
      setProcessing(false);
    }
  }

  return (
    <>
      <Header />
      <main style={{ flex: 1, maxWidth: '900px', margin: '0 auto', padding: '2rem 1.5rem', width: '100%' }}>
        <div style={{ marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '1.75rem' }}>🔄</span>
            <h1 style={{ fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
              Rotate Pages
            </h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9375rem' }}>
            Select pages, choose a rotation, then download the corrected PDF.
          </p>
        </div>

        {!pdfBuffer && (
          <DropZone onFiles={handleFile} accept="application/pdf" label="Drop a PDF file here or click to browse" sublabel="One file at a time" />
        )}

        {error && <div className="alert-error" style={{ marginTop: '1rem' }}>{error}</div>}

        {loading && (
          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <div className="spinner" style={{ width: '2rem', height: '2rem', borderWidth: '3px', margin: '0 auto 0.75rem' }} />
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Loading page previews… {loadProgress}%</p>
          </div>
        )}

        {thumbs.length > 0 && (
          <>
            {/* Controls */}
            <div style={{ marginTop: '1.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.875rem', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9375rem' }}>
                  {pageCount} pages · {selected.size} selected
                </span>
                <button className="btn-outline" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }} onClick={selectAll}>Select all</button>
                <button className="btn-outline" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }} onClick={clearSel}>Clear</button>
              </div>

              {/* Rotation picker */}
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>Rotate:</span>
                {ROTATIONS.map((r) => (
                  <button
                    key={r.value}
                    onClick={() => setRotation(r.value)}
                    style={{
                      padding: '0.35rem 0.875rem',
                      borderRadius: '0.375rem',
                      border: '1.5px solid',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                      borderColor: rotation === r.value ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: rotation === r.value ? 'var(--accent)' : 'transparent',
                      color: rotation === r.value ? '#fff' : 'var(--text-secondary)',
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Thumbnail grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.75rem', marginTop: '1rem' }}>
              {thumbs.map((src, idx) => (
                <div
                  key={idx}
                  className={`thumb-card${selected.has(idx) ? ' selected' : ''}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => togglePage(idx)}
                >
                  <div style={{ aspectRatio: '3/4', overflow: 'hidden', backgroundColor: '#f8fafc', position: 'relative' }}>
                    <img src={src} alt={`Page ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    {selected.has(idx) && (
                      <div style={{ position: 'absolute', top: '0.35rem', left: '0.35rem', backgroundColor: 'var(--accent)', color: '#fff', borderRadius: '0.25rem', padding: '0.1rem 0.4rem', fontSize: '0.65rem', fontWeight: 700 }}>
                        {rotation === 90 ? '↻ 90°' : rotation === 180 ? '↻ 180°' : '↺ 90°'}
                      </div>
                    )}
                  </div>
                  <div style={{ padding: '0.35rem', textAlign: 'center', borderTop: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>Page {idx + 1}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.875rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="btn-accent" onClick={handleRotate} disabled={processing || selected.size === 0}>
                {processing
                  ? <><span className="spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }} /> Processing…</>
                  : <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    Apply Rotation &amp; Download
                  </>
                }
              </button>
              <button className="btn-outline" style={{ fontSize: '0.875rem' }} onClick={() => { setPdfBuffer(null); setThumbs([]); setFileName(''); setSelected(new Set()); setError(''); setSuccess(false); }}>
                Upload different PDF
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
