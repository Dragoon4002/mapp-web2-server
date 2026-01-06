import { Router, Request, Response } from 'express';
import {
  getUserById,
  getUserByUsername,
  getPostsByUser,
  getUserStats,
  getAllUsers,
} from '../store';
import { UserProfile } from '../types';

const router = Router();

// GET /api/users - Get all users
router.get('/', (req: Request, res: Response) => {
  const users = getAllUsers();
  res.json(users);
});

// GET /api/users/:identifier - Get user profile by ID or username
router.get('/:identifier', (req: Request, res: Response) => {
  const { identifier } = req.params;

  // Try to find user by ID first, then by username
  let user = getUserById(identifier);
  if (!user) {
    user = getUserByUsername(identifier);
  }

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const stats = getUserStats(user.userId);

  const profile: UserProfile = {
    user,
    stats,
  };

  res.json(profile);
});

// GET /api/users/:identifier/posts - Get user's posts
router.get('/:identifier/posts', (req: Request, res: Response) => {
  const { identifier } = req.params;

  // Try to find user by ID first, then by username
  let user = getUserById(identifier);
  if (!user) {
    user = getUserByUsername(identifier);
  }

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const posts = getPostsByUser(user.userId);

  // Sort by creation time (newest first)
  posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({
    userId: user.userId,
    username: user.username,
    posts,
    count: posts.length,
  });
});

// GET /api/users/:identifier/stats - Get user statistics
router.get('/:identifier/stats', (req: Request, res: Response) => {
  const { identifier } = req.params;

  // Try to find user by ID first, then by username
  let user = getUserById(identifier);
  if (!user) {
    user = getUserByUsername(identifier);
  }

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const stats = getUserStats(user.userId);

  res.json({
    userId: user.userId,
    username: user.username,
    stats,
  });
});

export default router;
