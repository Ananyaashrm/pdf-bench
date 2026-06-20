export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border)',
        backgroundColor: 'var(--bg-secondary)',
        marginTop: 'auto',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '1.75rem 1.5rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        {/* Left — name + email */}
        <div style={{ fontSize: '1.0625rem', color: 'var(--text-muted)' }}>
          <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
            Ananya Sharma
          </span>
          {' — '}
          <a
            href="mailto:ananya.23b0101205@abes.ac.in"
            style={{ color: 'var(--accent)', textDecoration: 'none' }}
          >
            ananya.23b0101205@abes.ac.in
          </a>
        </div>

        {/* Right — privacy note + CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '0.875rem',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
            }}
          >
            🔒 All processing is local — files never leave your device
          </span>

          <a
            href="https://digitalheroesco.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent"
            style={{ fontSize: '1rem', padding: '0.625rem 1.375rem' }}
          >
            Built for Digital Heroes
          </a>
        </div>
      </div>
    </footer>
  );
}
