import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const tools = [
  {
    href: '/merge',
    emoji: '🔗',
    name: 'Merge PDFs',
    desc: 'Combine multiple PDF files into one — drag to reorder before merging.',
    delay: 'delay-1',
    color: '#0d9488',
    bg: 'rgba(13,148,136,0.08)',
  },
  {
    href: '/split',
    emoji: '✂️',
    name: 'Split PDF',
    desc: 'Extract specific pages or page ranges from any PDF into a new file.',
    delay: 'delay-2',
    color: '#7c3aed',
    bg: 'rgba(124,58,237,0.08)',
  },
  {
    href: '/rotate',
    emoji: '🔄',
    name: 'Rotate Pages',
    desc: 'Fix page orientation — rotate any page 90°, 180°, or 270° in seconds.',
    delay: 'delay-3',
    color: '#b45309',
    bg: 'rgba(180,83,9,0.08)',
  },
  {
    href: '/reorder',
    emoji: '↕️',
    name: 'Reorder / Remove Pages',
    desc: 'Drag pages to reorder them, or click × to delete unwanted pages.',
    delay: 'delay-4',
    color: '#0369a1',
    bg: 'rgba(3,105,161,0.08)',
  },
  {
    href: '/images-to-pdf',
    emoji: '🖼️',
    name: 'Images → PDF',
    desc: 'Convert JPG/PNG images into a single PDF — one image per page, auto-fitted.',
    delay: 'delay-5',
    color: '#be185d',
    bg: 'rgba(190,24,93,0.08)',
  },
];

export default function HomePage() {
  return (
    <>
      <Header />
      <main style={{ flex: 1 }}>
        {/* ── Hero ── */}
        <section
          style={{
            background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-primary) 100%)',
            borderBottom: '1px solid var(--border)',
            padding: '4rem 1.5rem 3.5rem',
            textAlign: 'center',
          }}
        >
          <div style={{ maxWidth: '680px', margin: '0 auto' }}>
            <div
              className="animate-fadeIn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: 'var(--accent-light)',
                color: 'var(--accent)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                padding: '0.3rem 0.875rem',
                borderRadius: '9999px',
                marginBottom: '1.5rem',
                border: '1px solid var(--accent)',
                opacity: 0.9,
              }}
            >
              🔒 100% Private — Files Never Leave Your Browser
            </div>

            <h1
              className="animate-slideUp"
              style={{
                fontSize: 'clamp(2rem, 5vw, 3rem)',
                fontWeight: 800,
                color: 'var(--text-primary)',
                lineHeight: 1.15,
                letterSpacing: '-0.03em',
                margin: '0 0 1rem',
              }}
            >
              Free PDF Tools,{' '}
              <span style={{ color: 'var(--accent)' }}>Completely Private</span>
            </h1>

            <p
              className="animate-slideUp delay-1"
              style={{
                fontSize: '1.125rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.7,
                margin: '0 0 1.5rem',
              }}
            >
              Merge, split, rotate, reorder, and convert PDFs — all processed
              locally in your browser. No uploads. No accounts. No data ever
              sent to a server.
            </p>

            <div
              className="animate-slideUp delay-2"
              style={{
                display: 'flex',
                gap: '0.75rem',
                justifyContent: 'center',
                flexWrap: 'wrap',
                fontSize: '0.875rem',
                color: 'var(--text-muted)',
              }}
            >
              {['✅ No sign-up required', '✅ Works offline', '✅ Open source friendly', '✅ Free forever'].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        </section>

        {/* ── Tool cards ── */}
        <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 1.5rem' }}>
          <h2
            style={{
              fontSize: '1.125rem',
              fontWeight: 700,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '1.5rem',
              textAlign: 'center',
            }}
          >
            Choose a Tool
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {tools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className={`card animate-slideUp ${tool.delay}`}
                style={{
                  padding: '1.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.875rem',
                  textDecoration: 'none',
                }}
              >
                <div
                  style={{
                    width: '3rem',
                    height: '3rem',
                    borderRadius: '0.75rem',
                    backgroundColor: tool.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem',
                    flexShrink: 0,
                  }}
                >
                  {tool.emoji}
                </div>
                <div>
                  <h3
                    style={{
                      fontWeight: 700,
                      fontSize: '1.0625rem',
                      color: 'var(--text-primary)',
                      margin: '0 0 0.375rem',
                    }}
                  >
                    {tool.name}
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
                    {tool.desc}
                  </p>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    color: tool.color,
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    marginTop: 'auto',
                  }}
                >
                  Get started
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Privacy callout ── */}
        <section
          style={{
            maxWidth: '800px',
            margin: '0 auto 3rem',
            padding: '0 1.5rem',
          }}
        >
          <div
            style={{
              backgroundColor: 'var(--accent-light)',
              border: '1px solid var(--accent)',
              borderRadius: '0.875rem',
              padding: '1.5rem 2rem',
              display: 'flex',
              gap: '1rem',
              alignItems: 'flex-start',
            }}
          >
            <span style={{ fontSize: '1.75rem', flexShrink: 0 }}>🛡️</span>
            <div>
              <h3 style={{ fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.4rem', fontSize: '1.0625rem' }}>
                Your privacy is not a feature — it's the architecture
              </h3>
              <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9375rem', lineHeight: 1.65 }}>
                Every tool on PDFbench runs entirely inside your browser using WebAssembly
                and JavaScript. When you open a PDF here, it is read locally and{' '}
                <strong>never transmitted to any server</strong>. We have no backend, no file
                storage, and no analytics that touch your documents.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
