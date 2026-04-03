import React from 'react';
import { Link } from 'react-router-dom';

const HeartIcon = ({ filled }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? '#ef4444' : 'none'}
    stroke={filled ? '#ef4444' : 'currentColor'} strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
  </svg>
);
const EyeIcon = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);

const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

const PostCard = ({ post, onTagClick }) => (
  <article className="card post-card">
    <div className="post-card-img">
      {post.coverImage
        ? <img src={post.coverImage} alt={post.title} loading="lazy" />
        : <div className="post-card-img-placeholder">✍️</div>
      }
    </div>

    <div className="post-card-body">
      {post.tags?.length > 0 && (
        <div className="post-card-tags">
          {post.tags.slice(0, 3).map(tag => (
            <span key={tag} className="tag" onClick={() => onTagClick?.(tag)}>{tag}</span>
          ))}
        </div>
      )}

      <h2 className="post-card-title">
        <Link to={`/post/${post.slug}`}>{post.title}</Link>
      </h2>

      {post.excerpt && <p className="post-card-excerpt">{post.excerpt}</p>}

      <div className="post-card-meta">
        <div className="post-card-author">
          <div className="avatar">
            <img
              src={`https://api.dicebear.com/7.x/initials/svg?seed=${post.authorName}`}
              alt={post.authorName}
            />
          </div>
          <div>
            <div className="author-name">{post.authorName}</div>
            <div className="post-date">{formatDate(post.createdAt)}</div>
          </div>
        </div>

        <div className="post-stats">
          <span className="post-stat"><EyeIcon /> {post.views}</span>
          <span className="post-stat" style={{ color: post.isLikedByCurrentUser ? '#ef4444' : undefined }}>
            <HeartIcon filled={post.isLikedByCurrentUser} /> {post.likesCount}
          </span>
        </div>
      </div>
    </div>
  </article>
);

export default PostCard;
