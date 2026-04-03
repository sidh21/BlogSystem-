import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { postsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Toggle = ({ on, onToggle }) => (
  <div className={`toggle-track${on ? ' on' : ''}`} onClick={onToggle} role="switch" aria-checked={on}>
    <div className="toggle-thumb" />
  </div>
);

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80',
  'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=800&q=80',
  'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&q=80',
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&q=80',
  'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80',
];

const EditorPage = () => {
  const { id } = useParams(); // 'new' or post id
  const isNew = id === 'new';
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({
    title: '',
    content: '',
    excerpt: '',
    coverImage: '',
    tags: [],
    published: true,
  });
  const [tagInput, setTagInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!isNew);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);

  // Load existing post
  useEffect(() => {
    if (isNew) return;
    const load = async () => {
      try {
        const { data } = await postsApi.getBySlug(id).catch(() => postsApi.getMine({ pageSize: 100 }));
        // Try to find by id in my posts
        setFetching(true);
        const myPosts = await postsApi.getMine({ pageSize: 100 });
        const post = myPosts.data.items.find(p => p.id === id);
        if (!post) { toast.error('Post not found'); navigate('/dashboard'); return; }
        setForm({
          title: post.title,
          content: post.content,
          excerpt: post.excerpt,
          coverImage: post.coverImage,
          tags: post.tags,
          published: post.published,
        });
      } catch {
        toast.error('Failed to load post');
        navigate('/dashboard');
      } finally {
        setFetching(false);
      }
    };
    load();
  }, [id, isNew, navigate]);

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const addTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagInput.trim().replace(',', '');
      if (val && !form.tags.includes(val) && form.tags.length < 5) {
        set('tags', [...form.tags, val]);
        setTagInput('');
      }
    }
  };

  const removeTag = (tag) => set('tags', form.tags.filter(t => t !== tag));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) { setError('A title is required.'); return; }
    if (!form.content.trim()) { setError('Content cannot be empty.'); return; }
    setLoading(true);
    try {
      if (isNew) {
        const { data } = await postsApi.create(form);
        toast.success('Post published! 🎉');
        navigate(`/post/${data.slug}`);
      } else {
        await postsApi.update(id, form);
        toast.success('Post updated!');
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save post.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return (
    <div className="container" style={{ paddingTop: 60 }}>
      <div className="skeleton" style={{ height: 60, marginBottom: 24 }} />
      <div className="skeleton" style={{ height: 400 }} />
    </div>
  );

  return (
    <div className="editor-page">
      <div className="container">
        {/* Header */}
        <div className="editor-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>
              {isNew ? 'New Post' : 'Edit Post'}
            </h1>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setPreview(p => !p)}
              >
                {preview ? 'Edit' : 'Preview'}
              </button>
              <button
                type="submit"
                form="post-form"
                className="btn btn-primary btn-sm"
                disabled={loading}
              >
                {loading ? 'Saving…' : isNew ? 'Publish post' : 'Save changes'}
              </button>
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
        </div>

        <form id="post-form" onSubmit={handleSubmit}>
          {preview ? (
            /* ── Preview ── */
            <div>
              {form.coverImage && (
                <img src={form.coverImage} alt="Cover" style={{ width: '100%', maxHeight: 360, objectFit: 'cover', borderRadius: 'var(--radius-lg)', marginBottom: 32 }} />
              )}
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 42, fontWeight: 700, letterSpacing: '-0.03em', marginBottom: 20 }}>
                {form.title || 'Untitled Post'}
              </h1>
              <div className="post-content">
                {form.content.split('\n').map((para, i) => para.trim() ? <p key={i}>{para}</p> : <br key={i} />)}
              </div>
            </div>
          ) : (
            /* ── Editor ── */
            <div className="editor-layout">
              <div>
                {/* Title */}
                <div style={{ marginBottom: 24 }}>
                  <input
                    className="form-input editor-title-input"
                    placeholder="Your post title…"
                    value={form.title}
                    onChange={e => set('title', e.target.value)}
                    maxLength={120}
                  />
                </div>

                {/* Content */}
                <div className="form-group">
                  <label className="form-label">Content</label>
                  <textarea
                    className="form-textarea editor-content-input"
                    placeholder="Tell your story… (Markdown-style formatting supported)"
                    value={form.content}
                    onChange={e => set('content', e.target.value)}
                  />
                </div>

                {/* Excerpt */}
                <div className="form-group">
                  <label className="form-label">Excerpt <span style={{ fontWeight: 400, color: 'var(--ink-4)' }}>(optional – shown in post cards)</span></label>
                  <textarea
                    className="form-textarea"
                    placeholder="A short summary of your post…"
                    value={form.excerpt}
                    onChange={e => set('excerpt', e.target.value)}
                    style={{ minHeight: 80 }}
                    maxLength={280}
                  />
                </div>
              </div>

              {/* Sidebar */}
              <div className="editor-sidebar">
                {/* Publish */}
                <div className="editor-panel">
                  <div className="editor-panel-title">Status</div>
                  <div className="published-toggle">
                    <Toggle on={form.published} onToggle={() => set('published', !form.published)} />
                    <span style={{ fontSize: 14, color: form.published ? 'var(--green)' : 'var(--ink-4)', fontWeight: 500 }}>
                      {form.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                </div>

                {/* Cover Image */}
                <div className="editor-panel">
                  <div className="editor-panel-title">Cover Image</div>
                  <input
                    className="form-input"
                    placeholder="Paste image URL…"
                    value={form.coverImage}
                    onChange={e => set('coverImage', e.target.value)}
                    style={{ marginBottom: 12 }}
                  />
                  {form.coverImage && (
                    <img src={form.coverImage} alt="Cover preview" style={{ width: '100%', borderRadius: 6, aspectRatio: '16/9', objectFit: 'cover', marginBottom: 10 }} />
                  )}
                  <div style={{ fontSize: 12, color: 'var(--ink-4)', marginBottom: 6 }}>Quick picks:</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4 }}>
                    {SAMPLE_IMAGES.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt=""
                        onClick={() => set('coverImage', img)}
                        style={{
                          width: '100%', aspectRatio: '1', objectFit: 'cover',
                          borderRadius: 4, cursor: 'pointer', opacity: form.coverImage === img ? 1 : 0.7,
                          border: form.coverImage === img ? '2px solid var(--accent)' : '2px solid transparent',
                          transition: 'all 0.15s'
                        }}
                      />
                    ))}
                  </div>
                  {form.coverImage && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => set('coverImage', '')} style={{ marginTop: 8, width: '100%', justifyContent: 'center', color: 'var(--ink-4)' }}>
                      Remove image
                    </button>
                  )}
                </div>

                {/* Tags */}
                <div className="editor-panel">
                  <div className="editor-panel-title">Tags <span style={{ fontWeight: 400, color: 'var(--ink-4)' }}>({form.tags.length}/5)</span></div>
                  <input
                    className="form-input"
                    placeholder="Add tag, press Enter…"
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={addTag}
                    disabled={form.tags.length >= 5}
                    style={{ marginBottom: 8 }}
                  />
                  {form.tags.length > 0 && (
                    <div className="tags-input">
                      {form.tags.map(tag => (
                        <span key={tag} className="tag-remove" onClick={() => removeTag(tag)}>
                          {tag} ✕
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default EditorPage;
