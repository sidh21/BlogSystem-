import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePosts } from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import Pagination from '../components/Pagination';

const EditIcon = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
    <path d="M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
  </svg>
);
const EyeIcon = () => (
  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);
const HeartIcon = () => (
  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
  </svg>
);
const PlusIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const PAGE_SIZE = 10;

const DashboardPage = () => {
  const { user } = useAuth();
  const { posts, total, loading, fetchMine, deletePost } = usePosts();
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchMine({ page, pageSize: PAGE_SIZE });
  }, [page, fetchMine]);

  const handleDelete = async (post) => {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    setDeletingId(post.id);
    await deletePost(post.id);
    setDeletingId(null);
    fetchMine({ page, pageSize: PAGE_SIZE });
  };

  const formatDate = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  // Stats
  const totalViews = posts.reduce((s, p) => s + p.views, 0);
  const totalLikes = posts.reduce((s, p) => s + p.likesCount, 0);
  const publishedCount = posts.filter(p => p.published).length;

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1 className="page-title">My Posts</h1>
            <p style={{ color: 'var(--ink-3)', marginTop: 4 }}>
              Welcome back, <strong>{user?.username}</strong>
            </p>
          </div>
          <Link to="/editor/new" className="btn btn-primary">
            <PlusIcon /> New Post
          </Link>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 36 }}>
          {[
            { label: 'Total Posts', value: total },
            { label: 'Published', value: publishedCount },
            { label: 'Total Views', value: totalViews.toLocaleString() },
            { label: 'Total Likes', value: totalLikes.toLocaleString() },
          ].map(stat => (
            <div key={stat.label} style={{
              background: '#fff', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '20px 24px'
            }}>
              <div style={{ fontSize: 28, fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '-0.02em' }}>
                {stat.value}
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-4)', marginTop: 2 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Posts list */}
        {loading ? (
          <>
            {[...Array(4)].map((_, i) => (
              <div key={i} style={{ height: 76, marginBottom: 12, borderRadius: 'var(--radius-lg)' }} className="skeleton" />
            ))}
          </>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✍️</div>
            <h3>No posts yet</h3>
            <p>Write your first post and share it with the world.</p>
            <Link to="/editor/new" className="btn btn-primary" style={{ marginTop: 20 }}>
              <PlusIcon /> Write your first post
            </Link>
          </div>
        ) : (
          <>
            {posts.map(post => (
              <div key={post.id} className="post-list-item">
                {/* Cover thumb */}
                {post.coverImage ? (
                  <div style={{ width: 56, height: 40, borderRadius: 6, overflow: 'hidden', flexShrink: 0 }}>
                    <img src={post.coverImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ) : (
                  <div style={{ width: 56, height: 40, borderRadius: 6, background: 'var(--paper-2)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                    📝
                  </div>
                )}

                <div className="post-list-info">
                  <div className="post-list-title">
                    <Link to={`/post/${post.slug}`}>{post.title}</Link>
                  </div>
                  <div className="post-list-meta">
                    <span>{formatDate(post.createdAt)}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><EyeIcon /> {post.views}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><HeartIcon /> {post.likesCount}</span>
                    {post.tags?.slice(0, 2).map(t => (
                      <span key={t} className="tag" style={{ cursor: 'default', fontSize: 10, padding: '2px 8px' }}>{t}</span>
                    ))}
                  </div>
                </div>

                <span className={`badge ${post.published ? 'badge-published' : 'badge-draft'}`}>
                  {post.published ? 'Published' : 'Draft'}
                </span>

                <div className="post-list-actions">
                  <Link to={`/editor/${post.id}`} className="btn btn-outline btn-sm">
                    <EditIcon /> Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(post)}
                    className="btn btn-danger btn-sm"
                    disabled={deletingId === post.id}
                  >
                    <TrashIcon /> {deletingId === post.id ? '…' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}

            <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPage={setPage} />
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
