'use client';

import { useState, useCallback } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DropZone from '@/components/DropZone';
import { splitPDF, downloadBytes, countPages } from '@/lib/pdfUtils';
import { renderAllThumbnails } from '@/lib/renderThumbnail';

export default function SplitPage() {
  const [pdfBuffer, setPdfBuffer] = useState(null);
  const [fileName, setFileName] = useState('');
  const [thumbs, setThumbs] = useState([]);
  const [pageCount, setPageCount] = useState(0);
  const [selected, setSelected] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  // Range mode
  const [rangeFrom, setRangeFrom] = useState('');
  const [rangeTo, setRangeTo] = useState('');

  const handleFile = useCallback(async (files) => {
    const file = files[0];
    if (!file || file.type !== 'application/pdf') {
      setError('Please upload a valid PDF file.');
      return;
    }
    setError('');
    setLoading(true);
    setLoadProgress(0);
    setThumbs([]);
    setSelected(new Set());
    setSuccess(false);
    try {
      const buffer = await file.arrayBuffer();
      setPdfBuffer(buffer);
      setFileName(file.name);
      const count = await countPages(buffer);
      setPageCount(count);
      const rendered = await renderAllThumbnails(buffer, 0.35, (i, total) => {
        setLoadProgress(Math.round((i / total) * 100));
      });
      setThumbs(rendered);
    } catch (e) {
      setError('Could not read PDF: ' + (e.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  function togglePage(idx) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
    setSuccess(false);
  }

  function applyRange() {
    const from = parseInt(rangeFrom, 10);
    const to = parseInt(rangeTo, 10);
    if (!from || !to || from < 1 || to > pageCount || from > to) {
      setError(`Enter a valid range between 1 and ${pageCount}.`);
      return;
    }
    setError('');
    const indices = new Set();
    for (let i = from - 1; i < to; i++) indices.add(i);
    setSelected(indices);
  }

  function selectAll() { setSelected(new Set(thumbs.map((_, i) => i))); }
  function clearSelection() { setSelected(new Set()); }

  async function handleSplit() {
    if (selected.size === 0) {
      setError('Select at least one page to extract.');
      return;
    }
    setProcessing(true);
    setError('');
    setSuccess(false);
    try {
      const indices = Array.from(selected).sort((a, b) => a - b);
      const bytes = await splitPDF(pdfBuffer, indices);
      const base = fileName.replace(/\.pdf$/i, '');
      downloadBytes(bytes, `${base}_pages_${indices.map(i => i + 1).join('-')}.pdf`);
      setSuccess(true);
    } catch (e) {
      setError('Split failed: ' + (e.message || 'Unknown error'));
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
            <span style={{ fontSize: '1.75rem' }}>✂️</span>
            <h1 style={{ fontWeight: 800, fontSize: '1.75rem', color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
              Split PDF
            </h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9375rem' }}>
            Upload a PDF, select the pages you want to extract, then download them as a new file.
          </p>
        </div>

        {!pdfBuffer && (
          <DropZone onFiles={handleFile} accept="application/pdf" label="Drop a PDF file here or click to browse" sublabel="Only one file at a time" />
        )}

        {error && <div className="alert-error" style={{ marginTop: '1rem' }}>{error}</div>}

        {loading && (
          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <div className="spinner" style={{ width: '2rem', height: '2rem', borderWidth: '3px', margin: '0 auto 0.75rem' }} />
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Rendering page previews… {loadProgress}%</p>
          </div>
        )}

        {thumbs.length > 0 && (
          <>
            {/* Controls row */}
            <div style={{ marginTop: '1.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9375rem' }}>
                  {pageCount} pages · {selected.size} selected
                </span>
                <button className="btn-outline" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }} onClick={selectAll}>Select all</button>
                <button className="btn-outline" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }} onClick={clearSelection}>Clear</button>
              </div>

              {/* Range selector */}
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Pages</span>
                <input
                  type="number" min="1" max={pageCount} value={rangeFrom}
                  onChange={e => setRangeFrom(e.target.value)}
                  placeholder="From"
                  style={{ width: '70px', padding: '0.3rem 0.5rem', borderRadius: '0.375rem', border: '1.5px solid var(--border)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
                />
                <span style={{ color: 'var(--text-muted)' }}>–</span>
                <input
                  type="number" min="1" max={pageCount} value={rangeTo}
                  onChange={e => setRangeTo(e.target.value)}
                  placeholder="To"
                  style={{ width: '70px', padding: '0.3rem 0.5rem', borderRadius: '0.375rem', border: '1.5px solid var(--border)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: '0.875rem' }}
                />
                <button className="btn-outline" style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }} onClick={applyRange}>Apply</button>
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
                      <div style={{
                        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(13,148,136,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <div style={{ width: '1.5rem', height: '1.5rem', borderRadius: '50%', backgroundColor: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12"/>
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>
                  <div style={{ padding: '0.35rem', textAlign: 'center', borderTop: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>Page {idx + 1}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Action row */}
            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.875rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="btn-accent" onClick={handleSplit} disabled={processing || selected.size === 0}>
                {processing ? (
                  <><span className="spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }} /> Processing…</>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="7 10 12 15 17 10"/>
                      <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    Extract &amp; Download ({selected.size} page{selected.size !== 1 ? 's' : ''})
                  </>
                )}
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
