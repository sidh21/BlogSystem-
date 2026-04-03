import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PenIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>
  </svg>
);

const UserIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z"/>
  </svg>
);

const Navbar = () => {
  const { user, logout, isAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-inner">
          <Link to="/" className="navbar-logo">
            Ink<span>&</span>Ether
          </Link>

          <div className="navbar-nav">
            <Link to="/" className="btn btn-ghost btn-sm"
              style={{ color: location.pathname === '/' ? 'var(--accent)' : undefined }}>
              Explore
            </Link>

            {isAuth ? (
              <>
                <Link to="/dashboard" className="btn btn-ghost btn-sm">Dashboard</Link>
                <Link to="/editor/new" className="btn btn-primary btn-sm">
                  <PenIcon /> Write
                </Link>

                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => setMenuOpen(p => !p)}
                    className="avatar"
                    style={{ cursor: 'pointer', border: '2px solid var(--border)' }}
                    title={user?.username}
                  >
                    <img
                      src={user?.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.username}`}
                      alt={user?.username}
                    />
                  </button>

                  {menuOpen && (
                    <div style={{
                      position: 'absolute', top: '42px', right: 0,
                      background: '#fff', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)',
                      minWidth: '180px', zIndex: 200, overflow: 'hidden'
                    }}>
                      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--paper-2)' }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{user?.username}</div>
                        <div style={{ fontSize: 12, color: 'var(--ink-4)' }}>{user?.email}</div>
                      </div>
                      <Link to="/profile" onClick={() => setMenuOpen(false)}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', fontSize: 14, color: 'var(--ink-2)' }}>
                        <UserIcon /> Profile
                      </Link>
                      <button onClick={handleLogout}
                        style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 8, padding: '10px 16px', fontSize: 14, color: '#dc2626', borderTop: '1px solid var(--paper-2)' }}>
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Get started</Link>
              </>
            )}
          </div>
        </div>
      </div>

      {menuOpen && (
        <div onClick={() => setMenuOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 150 }} />
      )}
    </nav>
  );
};

export default Navbar;
