'use client';

import { useState, useCallback, useRef } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DropZone from '@/components/DropZone';
import { imagesToPDF, downloadBytes } from '@/lib/pdfUtils';

export default function ImagesToPDFPage() {
  const [images, setImages] = useState([]); // [{name, buffer, mime, previewUrl, id}]
  const [processing, setProcessing] = useState(false);
  const [error, setError]   = useState('');
  const [success, setSuccess] = useState(false);
  const dragItem = useRef(null);
  const dragOver = useRef(null);

  const handleFiles = useCallback(async (incoming) => {
    const valid = incoming.filter((f) => f.type === 'image/jpeg' || f.type === 'image/png');
    if (valid.length !== incoming.length) {
      setError('Some files were skipped — only JPG and PNG images are accepted.');
    } else {
      setError('');
    }
    const entries = await Promise.all(
      valid.map(async (file) => {
        const buffer = await file.arrayBuffer();
        const previewUrl = URL.createObjectURL(file);
        return { name: file.name, buffer, mime: file.type, previewUrl, id: crypto.randomUUID() };
      })
    );
    setImages((prev) => [...prev, ...entries]);
    setSuccess(false);
  }, []);

  function removeImage(idx) {
    setImages((prev) => {
      URL.revokeObjectURL(prev[idx].previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
    setSuccess(false);
  }

  function onDragStart(idx) { dragItem.current = idx; }
  function onDragEnter(idx) { dragOver.current = idx; }
  function onDragEnd() {
    const from = dragItem.current, to = dragOver.current;
    if (from === null || to === null || from === to) return;
    setImages((prev) => {
      const arr = [...prev];
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      return arr;
    });
    dragItem.current = null; dragOver.current = null;
    setSuccess(false);
  }

  async function handleConvert() {
    if (images.length === 0) { setError('Please add at least one image.'); return; }
    setProcessing(true); setError(''); setSuccess(false);
    try {
      const bytes = await imagesToPDF(images.map(i => i.buffer), images.map(i => i.mime));
      downloadBytes(bytes, 'images.pdf');
      setSuccess(true);
    } catch (e) {
      setError('Conversion failed: ' + (e.message || 'Unknown error'));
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
            <span style={{ fontSize: '1.75rem' }}>🖼️</span>
            <h1 style={{ fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
              Images → PDF
            </h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9375rem' }}>
            Upload JPG or PNG images, drag to reorder, then combine them into a single PDF — one image per page.
          </p>
        </div>

        <DropZone
          onFiles={handleFiles}
          accept="image/jpeg,image/png"
          multiple
          label="Drop JPG / PNG images here or click to browse"
          sublabel="You can add more images after the initial upload"
        />

        {error && <div className="alert-error" style={{ marginTop: '1rem' }}>{error}</div>}

        {images.length > 0 && (
          <>
            <div style={{ marginTop: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9375rem' }}>
                {images.length} image{images.length !== 1 ? 's' : ''} — drag to reorder
              </span>
              <button className="btn-outline" style={{ fontSize: '0.8125rem', padding: '0.35rem 0.875rem' }}
                onClick={() => { images.forEach(i => URL.revokeObjectURL(i.previewUrl)); setImages([]); setSuccess(false); setError(''); }}>
                Clear all
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.875rem' }}>
              {images.map((img, idx) => (
                <div
                  key={img.id}
                  draggable
                  onDragStart={() => onDragStart(idx)}
                  onDragEnter={() => onDragEnter(idx)}
                  onDragEnd={onDragEnd}
                  onDragOver={(e) => e.preventDefault()}
                  className="thumb-card"
                  style={{ cursor: 'grab', position: 'relative', userSelect: 'none' }}
                >
                  <div style={{ aspectRatio: '3/4', overflow: 'hidden', backgroundColor: '#f8fafc' }}>
                    <img
                      src={img.previewUrl}
                      alt={img.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      draggable={false}
                    />
                  </div>
                  <div style={{ padding: '0.5rem', borderTop: '1px solid var(--border)' }}>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>
                      {idx + 1}. {img.name}
                    </p>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: '0.15rem 0 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {img.mime === 'image/png' ? 'PNG' : 'JPG'}
                    </p>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => removeImage(idx)}
                    aria-label={`Remove ${img.name}`}
                    style={{
                      position: 'absolute', top: '0.35rem', right: '0.35rem',
                      width: '1.4rem', height: '1.4rem', borderRadius: '50%',
                      backgroundColor: '#ef4444', color: '#fff', border: 'none',
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', fontWeight: 700, opacity: 0.9,
                    }}
                  >×</button>

                  {/* Page number badge */}
                  <div style={{
                    position: 'absolute', top: '0.35rem', left: '0.35rem',
                    backgroundColor: 'rgba(0,0,0,0.45)', color: '#fff',
                    borderRadius: '0.2rem', padding: '0.1rem 0.35rem', fontSize: '0.65rem', fontWeight: 700,
                  }}>
                    p.{idx + 1}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.875rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="btn-accent" onClick={handleConvert} disabled={processing || images.length === 0}>
                {processing
                  ? <><span className="spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }} /> Converting…</>
                  : <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    Convert &amp; Download PDF
                  </>
                }
              </button>
              {success && <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.9rem' }}>✅ images.pdf downloaded!</span>}
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
