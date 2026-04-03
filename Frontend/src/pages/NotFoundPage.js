import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', textAlign: 'center', padding: '40px 24px' }}>
    <div style={{ fontFamily: 'var(--font-display)', fontSize: 120, fontWeight: 700, lineHeight: 1, color: 'var(--paper-3)', letterSpacing: '-0.05em', marginBottom: 8 }}>
      404
    </div>
    <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 12 }}>
      Page not found
    </h1>
    <p style={{ color: 'var(--ink-3)', fontSize: 16, marginBottom: 32, maxWidth: 400 }}>
      The page you're looking for doesn't exist, or has been moved.
    </p>
    <Link to="/" className="btn btn-primary btn-lg">← Back to home</Link>
  </div>
);

export default NotFoundPage;
