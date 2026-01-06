import { Router, Request, Response } from 'express';
import { getRootPosts, getAllPosts } from '../store';
import { PaginatedResponse, Post } from '../types';

const router = Router();

// GET /api/feed - Get global feed (For You)
router.get('/', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 20;
  const offset = parseInt(req.query.offset as string) || 0;

  const allPosts = getRootPosts(); // Get all root posts
  const total = allPosts.length;

  const paginatedPosts = allPosts.slice(offset, offset + limit);

  const response: PaginatedResponse<Post> = {
    data: paginatedPosts,
    pagination: {
      total,
      limit,
      offset,
      hasMore: offset + limit < total,
    },
  };

  res.json(response);
});

// GET /api/feed/explore - Get explore feed
router.get('/explore', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 20;
  const offset = parseInt(req.query.offset as string) || 0;

  // For explore, show all posts sorted by engagement
  const allPosts = getAllPosts()
    .filter(p => p.visibility === 'PUBLIC')
    .sort((a, b) => {
      const engagementA = a.postMeta.likes + a.postMeta.comments;
      const engagementB = b.postMeta.likes + b.postMeta.comments;
      return engagementB - engagementA;
    });

  const total = allPosts.length;
  const paginatedPosts = allPosts.slice(offset, offset + limit);

  const response: PaginatedResponse<Post> = {
    data: paginatedPosts,
    pagination: {
      total,
      limit,
      offset,
      hasMore: offset + limit < total,
    },
  };

  res.json(response);
});

export default router;
