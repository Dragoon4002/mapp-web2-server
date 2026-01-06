import { Router, Request, Response } from 'express';
import {
  addLike,
  removeLike,
  hasUserLikedPost,
  getPostById,
  getChildPosts,
} from '../store';
import { LikePostRequest } from '../types';

const router = Router();

// POST /api/posts/:postId/like - Like a post
router.post('/:postId/like', (req: Request, res: Response) => {
  const { postId } = req.params;
  const body: LikePostRequest = req.body;

  // Check if post exists
  const post = getPostById(postId);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  // Validate userId
  if (!body.userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  // Add like
  const like = addLike(postId, body.userId);
  if (!like) {
    return res.status(409).json({ error: 'Post already liked by this user' });
  }

  res.status(201).json({
    success: true,
    like,
    postMeta: post.postMeta,
  });
});

// DELETE /api/posts/:postId/like - Unlike a post
router.delete('/:postId/like', (req: Request, res: Response) => {
  const { postId } = req.params;
  const userId = req.query.userId as string;

  // Check if post exists
  const post = getPostById(postId);
  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  // Validate userId
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  // Remove like
  const success = removeLike(postId, userId);
  if (!success) {
    return res.status(404).json({ error: 'Like not found' });
  }

  res.json({
    success: true,
    postMeta: post.postMeta,
  });
});

// GET /api/posts/:postId/liked - Check if user has liked a post
router.get('/:postId/liked', (req: Request, res: Response) => {
  const { postId } = req.params;
  const userId = req.query.userId as string;

  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  const liked = hasUserLikedPost(postId, userId);
  res.json({ postId, userId, liked });
});

// GET /api/posts/:postId/engagement - Get engagement counts
router.get('/:postId/engagement', (req: Request, res: Response) => {
  const { postId } = req.params;
  const post = getPostById(postId);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  res.json({
    postId,
    likes: post.postMeta.likes,
    comments: post.postMeta.comments,
  });
});

export default router;
