import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { postsApi } from '../api';
import { useComments } from '../hooks/useData';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const HeartIcon = ({ filled }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? '#ef4444' : 'none'}
    stroke={filled ? '#ef4444' : 'currentColor'} strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
  </svg>
);
const EyeIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
    <path d="M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
  </svg>
);
const EditIcon = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

const formatDate = d => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

const PostDetailPage = () => {
  const { slug } = useParams();
  const { user, isAuth } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liking, setLiking] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { comments, fetchComments, addComment, deleteComment } = useComments(post?.id);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await postsApi.getBySlug(slug);
        setPost(data);
      } catch {
        toast.error('Post not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  useEffect(() => {
    if (post?.id) fetchComments();
  }, [post?.id, fetchComments]);

  const handleLike = async () => {
    if (!isAuth) { toast.error('Sign in to like posts'); return; }
    setLiking(true);
    try {
      const { data } = await postsApi.toggleLike(post.id);
      setPost(data);
    } catch {
      toast.error('Failed to update like');
    } finally {
      setLiking(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try {
      await postsApi.delete(post.id);
      toast.success('Post deleted');
      navigate('/');
    } catch { toast.error('Failed to delete post'); }
  };

  const handleComment = async e => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    await addComment(commentText.trim());
    setCommentText('');
    setSubmitting(false);
  };

  const isAuthor = user?.id === post?.authorId;
  const isAdmin = user?.role === 'admin';

  if (loading) return (
    <div className="container-narrow" style={{ paddingTop: 60 }}>
      <div className="skeleton" style={{ height: 400, borderRadius: 12 }} />
    </div>
  );

  if (!post) return null;

  return (
    <div style={{ paddingBottom: 80 }}>
      {/* Cover Image */}
      {post.coverImage && (
        <div style={{ maxHeight: 480, overflow: 'hidden', marginBottom: 0 }}>
          <img
            src={post.coverImage}
            alt={post.title}
            style={{ width: '100%', height: 480, objectFit: 'cover' }}
          />
        </div>
      )}

      <div className="container-narrow" style={{ paddingTop: post.coverImage ? 40 : 60 }}>
        {/* Tags */}
        {post.tags?.length > 0 && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
            {post.tags.map(tag => (
              <Link key={tag} to={`/?tag=${tag}`} className="tag">{tag}</Link>
            ))}
          </div>
        )}

        {/* Title */}
        <h1 className="post-header-title">{post.title}</h1>

        {/* Meta Row */}
        <div className="post-meta-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="avatar avatar-lg">
              <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${post.authorName}`} alt={post.authorName} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{post.authorName}</div>
              <div style={{ fontSize: 13, color: 'var(--ink-4)' }}>{formatDate(post.createdAt)}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 'auto' }}>
            <span className="post-stat"><EyeIcon /> {post.views} views</span>
            <button
              className={`like-btn${post.isLikedByCurrentUser ? ' liked' : ''}`}
              onClick={handleLike}
              disabled={liking}
            >
              <HeartIcon filled={post.isLikedByCurrentUser} />
              {post.likesCount} {post.likesCount === 1 ? 'like' : 'likes'}
            </button>

            {(isAuthor || isAdmin) && (
              <div style={{ display: 'flex', gap: 6 }}>
                <Link to={`/editor/${post.id}`} className="btn btn-outline btn-sm">
                  <EditIcon /> Edit
                </Link>
                <button onClick={handleDelete} className="btn btn-danger btn-sm">
                  <TrashIcon /> Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="post-content">
          {post.content.split('\n').map((para, i) =>
            para.trim() ? <p key={i}>{para}</p> : <br key={i} />
          )}
        </div>

        {/* Comments */}
        <div className="comments-section">
          <h2 className="comments-title">
            {comments.length} Comment{comments.length !== 1 ? 's' : ''}
          </h2>

          {isAuth ? (
            <form onSubmit={handleComment} className="comment-form">
              <div className="comment-form-title">Leave a comment</div>
              <textarea
                className="form-textarea"
                placeholder="Share your thoughts…"
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                style={{ minHeight: 80, marginBottom: 12 }}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={submitting || !commentText.trim()}>
                {submitting ? 'Posting…' : 'Post comment'}
              </button>
            </form>
          ) : (
            <div className="comment-form" style={{ textAlign: 'center' }}>
              <p style={{ color: 'var(--ink-3)', marginBottom: 12 }}>
                <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 500 }}>Sign in</Link> to join the conversation
              </p>
            </div>
          )}

          {comments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--ink-4)' }}>
              <p>No comments yet. Be the first!</p>
            </div>
          ) : (
            comments.map(comment => (
              <div key={comment.id} className="comment-item">
                <div className="avatar">
                  <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${comment.authorName}`} alt={comment.authorName} />
                </div>
                <div className="comment-body">
                  <div>
                    <span className="comment-author">{comment.authorName}</span>
                    <span className="comment-date">
                      {new Date(comment.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <p className="comment-text">{comment.content}</p>
                </div>
                {(user?.id === comment.authorId || isAdmin) && (
                  <button
                    onClick={() => deleteComment(comment.id)}
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--ink-4)', alignSelf: 'flex-start' }}
                    title="Delete comment"
                  >
                    <TrashIcon />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetailPage;
