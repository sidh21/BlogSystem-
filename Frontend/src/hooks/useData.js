import { useState, useCallback } from 'react';
import { postsApi, commentsApi } from '../api';
import toast from 'react-hot-toast';

// ── usePosts ─────────────────────────────────────────────────────────────────
export const usePosts = () => {
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchPosts = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await postsApi.getAll(params);
      setPosts(data.items);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMine = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await postsApi.getMine(params);
      setPosts(data.items);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load your posts');
    } finally {
      setLoading(false);
    }
  }, []);

  const deletePost = useCallback(async (id) => {
    try {
      await postsApi.delete(id);
      setPosts(prev => prev.filter(p => p.id !== id));
      toast.success('Post deleted');
      return true;
    } catch {
      toast.error('Failed to delete post');
      return false;
    }
  }, []);

  const toggleLike = useCallback(async (id) => {
    try {
      const { data } = await postsApi.toggleLike(id);
      setPosts(prev => prev.map(p => p.id === id ? data : p));
      return data;
    } catch {
      toast.error('Failed to update like');
    }
  }, []);

  return { posts, total, loading, fetchPosts, fetchMine, deletePost, toggleLike };
};

// ── useComments ───────────────────────────────────────────────────────────────
export const useComments = (postId) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchComments = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    try {
      const { data } = await commentsApi.getByPost(postId);
      setComments(data);
    } catch {
      toast.error('Failed to load comments');
    } finally {
      setLoading(false);
    }
  }, [postId]);

  const addComment = useCallback(async (content) => {
    try {
      const { data } = await commentsApi.create(postId, { content });
      setComments(prev => [...prev, data]);
      toast.success('Comment added');
      return data;
    } catch {
      toast.error('Failed to add comment');
    }
  }, [postId]);

  const deleteComment = useCallback(async (commentId) => {
    try {
      await commentsApi.delete(postId, commentId);
      setComments(prev => prev.filter(c => c.id !== commentId));
      toast.success('Comment deleted');
    } catch {
      toast.error('Failed to delete comment');
    }
  }, [postId]);

  return { comments, loading, fetchComments, addComment, deleteComment };
};
