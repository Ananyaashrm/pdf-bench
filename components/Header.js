'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tools = [
  { href: '/merge',         label: 'Merge PDFs' },
  { href: '/split',         label: 'Split PDF' },
  { href: '/rotate',        label: 'Rotate Pages' },
  { href: '/reorder',       label: 'Reorder / Remove' },
  { href: '/images-to-pdf', label: 'Images → PDF' },
];

const SunIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1" x2="12" y2="3"/>
    <line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/>
    <line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
);

const MoonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
);

export default function Header() {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function toggleDark() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  }

  return (
    <>
      <style>{`
        .nav-desktop { display: flex; }
        .hamburger   { display: none; }

        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .hamburger   { display: inline-flex !important; }
        }

        .mobile-menu {
          display: none;
          flex-direction: column;
          gap: 0.25rem;
          padding: 0.625rem 1rem 0.875rem;
          border-top: 1px solid var(--border);
          background-color: var(--bg-secondary);
        }
        .mobile-menu.open { display: flex; }

        .mobile-nav-link {
          display: block;
          padding: 0.6rem 0.875rem;
          border-radius: 0.5rem;
          text-decoration: none;
          font-size: 0.9375rem;
          font-weight: 500;
          color: var(--text-secondary);
          transition: background-color 0.15s, color 0.15s;
        }
        .mobile-nav-link:hover {
          background-color: var(--bg-tertiary);
          color: var(--text-primary);
        }
        .mobile-nav-link.active {
          background-color: var(--accent-light);
          color: var(--accent);
          font-weight: 600;
        }
      `}</style>

      <header
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        {/* ── Main bar ── */}
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            padding: '0 1.25rem',
            height: '3.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0',
          }}
        >
          {/* Logo — fixed width, never shrinks */}
          <Link
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              textDecoration: 'none',
              flexShrink: 0,
              marginRight: '1rem',
            }}
          >
            <span style={{ fontSize: '1.375rem' }}>🗂️</span>
            <span
              style={{
                fontWeight: 700,
                fontSize: '1.0625rem',
                color: 'var(--text-primary)',
                letterSpacing: '-0.02em',
              }}
            >
              PDF<span style={{ color: 'var(--accent)' }}>bench</span>
            </span>
          </Link>

          {/* Desktop nav — takes available space, hidden on mobile */}
          <nav
            className="nav-desktop"
            style={{ flex: 1, gap: '0.125rem', alignItems: 'center', overflow: 'hidden' }}
          >
            {tools.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className="nav-link"
                style={
                  pathname === t.href
                    ? { color: 'var(--accent)', backgroundColor: 'var(--accent-light)' }
                    : {}
                }
              >
                {t.label}
              </Link>
            ))}
          </nav>

          {/* Right-side actions — always visible, never pushed */}
          <div
            style={{
              marginLeft: 'auto',
              display: 'flex',
              gap: '0.5rem',
              alignItems: 'center',
              flexShrink: 0,
            }}
          >
            {/* Dark mode toggle */}
            <button
              className="btn-ghost"
              onClick={toggleDark}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? <SunIcon /> : <MoonIcon />}
            </button>

            {/* Hamburger — mobile only */}
            <button
              className="btn-ghost hamburger"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <line x1="3" y1="12" x2="21" y2="12"/>
                  <line x1="3" y1="18" x2="21" y2="18"/>
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* ── Mobile dropdown menu ── */}
        <div className={`mobile-menu${menuOpen ? ' open' : ''}`} role="navigation" aria-label="Mobile navigation">
          {tools.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className={`mobile-nav-link${pathname === t.href ? ' active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {t.label}
            </Link>
          ))}
        </div>
      </header>
    </>
  );
}
