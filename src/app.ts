import express from 'express';
import dotenv from 'dotenv';
import logger from './logger';
import { initializeDemoData } from './store';

// Import routes
import feedRoutes from './routes/feed';
import postRoutes from './routes/posts';
import interactionRoutes from './routes/interactions';
import profileRoutes from './routes/profile';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0'; // Bind to all interfaces for cross-device access

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: express.Request, _res: express.Response, next: express.NextFunction) => {
  logger.info({ method: req.method, url: req.url }, 'Incoming request');
  next();
});

// Health check endpoint
app.get('/', (_req: express.Request, res: express.Response) => {
  res.json({
    service: 'Twitter-like API Server',
    version: '1.0.0',
    status: 'healthy',
    endpoints: {
      feed: '/api/feed',
      explore: '/api/feed/explore',
      posts: '/api/posts',
      interactions: '/api/posts/:postId/like',
      users: '/api/users',
    },
  });
});

// API Routes
app.use('/api/feed', feedRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/posts', interactionRoutes);
app.use('/api/users', profileRoutes);

// 404 handler
app.use((_req: express.Request, res: express.Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error({ err }, 'Unhandled error');
  res.status(500).json({ error: 'Internal server error' });
});

// Initialize demo data
initializeDemoData();

// Get local IP for Expo Go access
function getLocalIP(): string {
  const { networkInterfaces } = require('os');
  const nets = networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

// Start server
app.listen(PORT, HOST, () => {
  const localIP = getLocalIP();
  logger.info(`Server is running on http://${HOST}:${PORT}`);
  logger.info(`Local network access: http://${localIP}:${PORT}`);
  logger.info(`For Expo Go, set EXPO_PUBLIC_API_BASE_URL=http://${localIP}:${PORT}`);
});

export default app;