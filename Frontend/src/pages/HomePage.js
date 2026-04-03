import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { usePosts } from '../hooks/useData';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import { useAuth } from '../context/AuthContext';

const SearchIcon = () => (
  <svg className="filter-search-icon" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
  </svg>
);

const POPULAR_TAGS = ['Technology', 'Design', 'Programming', 'React', 'Career', 'Web', 'JavaScript', 'Life'];
const PAGE_SIZE = 9;

const HomePage = () => {
  const { posts, total, loading, fetchPosts } = usePosts();
  const { isAuth } = useAuth();
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, activeTag]);

  useEffect(() => {
    fetchPosts({ page, pageSize: PAGE_SIZE, search: debouncedSearch || undefined, tag: activeTag || undefined });
  }, [page, debouncedSearch, activeTag, fetchPosts]);

  const handleTagClick = useCallback((tag) => {
    setActiveTag(prev => prev === tag ? '' : tag);
  }, []);

  const SkeletonCard = () => (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div className="skeleton" style={{ height: 200 }} />
      <div style={{ padding: 24 }}>
        <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 12 }} />
        <div className="skeleton" style={{ height: 22, marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 22, width: '80%', marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 14, width: '60%' }} />
      </div>
    </div>
  );

  return (
    <>
      {/* ── Hero ── */}
      <div className="hero">
        <div className="container">
          <p className="hero-eyebrow">A place for ideas</p>
          <h1 className="hero-title">
            Words that <em>matter</em>,<br />stories worth reading
          </h1>
          <p className="hero-sub">
            Discover thoughtful writing on technology, design, culture, and the art of living well.
          </p>
          {!isAuth && (
            <Link to="/register" className="btn btn-primary btn-lg">
              Start writing today →
            </Link>
          )}
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="section-gap">
        <div className="container">
          {/* Filter bar */}
          <div className="filter-bar">
            <div className="filter-search">
              <SearchIcon />
              <input
                className="form-input"
                placeholder="Search posts…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {POPULAR_TAGS.map(tag => (
                <span
                  key={tag}
                  className={`tag${activeTag === tag ? ' active' : ''}`}
                  onClick={() => handleTagClick(tag)}
                >
                  {tag}
                </span>
              ))}
              {activeTag && !POPULAR_TAGS.includes(activeTag) && (
                <span className="tag active">{activeTag}</span>
              )}
              {activeTag && (
                <span className="tag" onClick={() => setActiveTag('')} style={{ opacity: 0.6 }}>✕ clear</span>
              )}
            </div>
          </div>

          {/* Results count */}
          {!loading && (
            <p style={{ fontSize: 14, color: 'var(--ink-4)', marginBottom: 24 }}>
              {total === 0 ? 'No posts found' : `${total} post${total !== 1 ? 's' : ''}${activeTag ? ` tagged "${activeTag}"` : ''}${debouncedSearch ? ` matching "${debouncedSearch}"` : ''}`}
            </p>
          )}

          {/* Grid */}
          {loading ? (
            <div className="posts-grid">
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : posts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <h3>No posts yet</h3>
              <p>Be the first to share something wonderful.</p>
              {isAuth && (
                <Link to="/editor/new" className="btn btn-primary" style={{ marginTop: 20 }}>
                  Write the first post
                </Link>
              )}
            </div>
          ) : (
            <div className="posts-grid">
              {posts.map(post => (
                <PostCard key={post.id} post={post} onTagClick={handleTagClick} />
              ))}
            </div>
          )}

          <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPage={setPage} />
        </div>
      </div>
    </>
  );
};

export default HomePage;
