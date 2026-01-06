import { Router, Request, Response } from 'express';
import {
  createPost,
  getPostById,
  getChildPosts,
  getParentChain
} from '../store';
import { CreatePostRequest, CreateCommentRequest } from '../types';

const router = Router();

// GET /api/posts/:postId - Get specific post details
router.get('/:postId', (req: Request, res: Response) => {
  const { postId } = req.params;
  const post = getPostById(postId);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  res.json(post);
});

// GET /api/posts/:postId/comments - Get immediate child posts (comments)
router.get('/:postId/comments', (req: Request, res: Response) => {
  const { postId } = req.params;
  const post = getPostById(postId);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  const comments = getChildPosts(postId);
  res.json({
    postId,
    comments,
    count: comments.length,
  });
});

// GET /api/posts/:postId/parents - Get parent post chain
router.get('/:postId/parents', (req: Request, res: Response) => {
  const { postId } = req.params;
  const post = getPostById(postId);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  const parents = getParentChain(postId);
  res.json({
    postId,
    parents,
    count: parents.length,
  });
});

// POST /api/posts - Create a root post
router.post('/', (req: Request, res: Response) => {
  const body: CreatePostRequest = req.body;

  // Validate required fields
  if (!body.creatorName || !body.creatorAddress) {
    return res.status(400).json({
      error: 'creatorName and creatorAddress are required'
    });
  }

  if (!body.text && !body.mediaMeta) {
    return res.status(400).json({
      error: 'Post must have either text or media content'
    });
  }

  // Create the post
  const newPost = createPost({
    creatorName: body.creatorName,
    creatorAddress: body.creatorAddress,
    postType: body.postType || 'NORMAL',
    text: body.text,
    mediaMeta: body.mediaMeta,
    parentPostId: body.parentPostId || null,
    rootPostId: '', // Will be set after creation
    visibility: body.visibility || 'PUBLIC',
  });

  // Set rootPostId
  if (body.parentPostId) {
    const parentPost = getPostById(body.parentPostId);
    if (parentPost) {
      newPost.rootPostId = parentPost.rootPostId;
    } else {
      return res.status(400).json({ error: 'Parent post not found' });
    }
  } else {
    newPost.rootPostId = newPost.postId;
  }

  res.status(201).json(newPost);
});

// POST /api/posts/:postId/comments - Create a comment (child post)
router.post('/:postId/comments', (req: Request, res: Response) => {
  const { postId } = req.params;
  const body: CreateCommentRequest = req.body;

  // Check if parent post exists
  const parentPost = getPostById(postId);
  if (!parentPost) {
    return res.status(404).json({ error: 'Parent post not found' });
  }

  // Validate required fields
  if (!body.creatorName || !body.creatorAddress) {
    return res.status(400).json({
      error: 'creatorName and creatorAddress are required'
    });
  }

  if (!body.text && !body.mediaMeta) {
    return res.status(400).json({
      error: 'Comment must have either text or media content'
    });
  }

  // Create the comment
  const comment = createPost({
    creatorName: body.creatorName,
    creatorAddress: body.creatorAddress,
    postType: 'NORMAL', // Comments are always NORMAL type
    text: body.text,
    mediaMeta: body.mediaMeta,
    parentPostId: postId,
    rootPostId: parentPost.rootPostId,
    visibility: body.visibility || 'PUBLIC',
  });

  res.status(201).json(comment);
});

export default router;
