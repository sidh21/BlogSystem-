import React, { useState } from 'react';
import { authApi } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, login, token } = useAuth();
  const [form, setForm] = useState({ bio: user?.bio || '', avatarUrl: user?.avatarUrl || '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    try {
      const { data } = await authApi.updateProfile(form);
      login(token, data);
      setSuccess(true);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '60px 0 80px' }}>
      <div className="container-narrow">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 8 }}>
          Your Profile
        </h1>
        <p style={{ color: 'var(--ink-3)', marginBottom: 40 }}>
          Manage how others see you on Ink&Ether.
        </p>

        {/* Avatar preview */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 40 }}>
          <div className="avatar avatar-xl">
            <img
              src={form.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.username}`}
              alt={user?.username}
              onError={e => { e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${user?.username}`; }}
            />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 20 }}>{user?.username}</div>
            <div style={{ color: 'var(--ink-4)', fontSize: 14 }}>{user?.email}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-4)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>
              Member since {new Date(user?.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
          </div>
        </div>

        {success && <div className="alert alert-success">Profile updated successfully!</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 32 }}>
            <div className="form-group">
              <label className="form-label">Avatar URL</label>
              <input
                className="form-input"
                name="avatarUrl"
                placeholder="https://example.com/avatar.jpg"
                value={form.avatarUrl}
                onChange={handleChange}
              />
              <p style={{ fontSize: 12, color: 'var(--ink-4)', marginTop: 6 }}>
                Enter a URL to any image. Leave blank for auto-generated avatar.
              </p>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Bio</label>
              <textarea
                className="form-textarea"
                name="bio"
                placeholder="Tell readers a little about yourself…"
                value={form.bio}
                onChange={handleChange}
                style={{ minHeight: 100 }}
                maxLength={280}
              />
              <p style={{ fontSize: 12, color: 'var(--ink-4)', marginTop: 6 }}>
                {form.bio.length}/280 characters
              </p>
            </div>
          </div>

          <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving…' : 'Save profile'}
            </button>
          </div>
        </form>

        {/* Account info */}
        <div style={{ marginTop: 40, background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 32 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Account Info</h2>
          <div style={{ display: 'grid', gap: 16 }}>
            {[
              { label: 'Username', value: user?.username },
              { label: 'Email', value: user?.email },
              { label: 'Role', value: user?.role },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, borderBottom: '1px solid var(--paper-2)' }}>
                <span style={{ fontSize: 14, color: 'var(--ink-3)', fontWeight: 500 }}>{label}</span>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
