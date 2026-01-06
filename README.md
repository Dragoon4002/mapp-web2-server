# Twitter-like API Server

A TypeScript-based REST API server for a Twitter-like social media application with tradeable posts. This is the non-Web3 version with all basic functionality implemented. Web3 features (blockchain payments, NFTs, etc.) are planned for future implementation.

## Features

✅ **Implemented:**
- Feed & Discovery (global feed, explore, pagination)
- Post viewing (details, comments, parent chains)
- Post creation (root posts and comments)
- Post interactions (likes, engagement counts)
- User profiles and statistics
- Tradeable post type flag (no payments yet)

🔜 **Planned Web3 Features:**
- Wallet integration (MetaMask, WalletConnect)
- Blockchain payments for tradeable posts
- NFT minting for posts
- Token economics and revenue sharing
- Smart contract integration
- Decentralized storage (IPFS, Arweave)
- Multi-chain support

See [TODO.md](./TODO.md) for complete feature list and roadmap.

## Tech Stack

- **Runtime:** Node.js with TypeScript
- **Framework:** Express.js
- **Logging:** Pino with pino-pretty
- **Validation:** Zod
- **Storage:** In-memory (for now)

## Project Structure

```
src/
├── app.ts              # Main application entry point
├── types.ts            # TypeScript type definitions
├── store.ts            # In-memory data store
├── logger.ts           # Logging configuration
└── routes/
    ├── feed.ts         # Feed & discovery endpoints
    ├── posts.ts        # Post CRUD endpoints
    ├── interactions.ts # Like/comment endpoints
    └── profile.ts      # User profile endpoints
```

## Getting Started

### Prerequisites

- Node.js 18+ (recommended)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file (optional):
   ```bash
   cp .env.example .env
   ```

### Running the Server

**Development mode with auto-reload:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

## API Endpoints

### Feed & Discovery

#### Get Global Feed
```http
GET /api/feed?limit=20&offset=0
```

Returns paginated list of root posts sorted by creation time.

**Query Parameters:**
- `limit` (optional): Number of posts per page (default: 20)
- `offset` (optional): Number of posts to skip (default: 0)

**Response:**
```json
{
  "data": [/* array of Post objects */],
  "pagination": {
    "total": 100,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

#### Get Explore Feed
```http
GET /api/feed/explore?limit=20&offset=0
```

Returns posts sorted by engagement (likes + comments).

---

### Posts

#### Get Post Details
```http
GET /api/posts/:postId
```

Returns a specific post by ID.

#### Get Post Comments
```http
GET /api/posts/:postId/comments
```

Returns all direct child posts (comments) for a given post.

#### Get Parent Chain
```http
GET /api/posts/:postId/parents
```

Returns the chain of parent posts from root to immediate parent.

#### Create Post
```http
POST /api/posts
Content-Type: application/json

{
  "creatorName": "alice",
  "creatorAddress": "user-id-here",
  "postType": "NORMAL",
  "text": "Hello world!",
  "visibility": "PUBLIC"
}
```

**Body Parameters:**
- `creatorName` (required): Username of creator
- `creatorAddress` (required): User ID of creator
- `postType` (optional): "NORMAL" or "TRADEABLE" (default: "NORMAL")
- `text` (optional): Post text content
- `mediaMeta` (optional): Media metadata object
- `parentPostId` (optional): ID of parent post (for threads)
- `visibility` (optional): "PUBLIC" or "FOLLOWERS" (default: "PUBLIC")

#### Create Comment
```http
POST /api/posts/:postId/comments
Content-Type: application/json

{
  "creatorName": "bob",
  "creatorAddress": "user-id-here",
  "text": "Great post!",
  "visibility": "PUBLIC"
}
```

---

### Interactions

#### Like a Post
```http
POST /api/posts/:postId/like
Content-Type: application/json

{
  "userId": "user-id-here"
}
```

#### Unlike a Post
```http
DELETE /api/posts/:postId/like?userId=user-id-here
```

#### Check if User Liked Post
```http
GET /api/posts/:postId/liked?userId=user-id-here
```

#### Get Engagement Stats
```http
GET /api/posts/:postId/engagement
```

Returns like and comment counts for a post.

---

### Profile

#### Get All Users
```http
GET /api/users
```

#### Get User Profile
```http
GET /api/users/:identifier
```

Get user by ID or username. Returns user info and statistics.

#### Get User's Posts
```http
GET /api/users/:identifier/posts
```

Returns all posts (root and comments) by a user.

#### Get User Statistics
```http
GET /api/users/:identifier/stats
```

Returns post count, total likes, etc.

---

## Data Models

### Post
```typescript
{
  postId: string;
  creatorName: string;
  creatorAddress: string;
  postType: "NORMAL" | "TRADEABLE";
  text?: string;
  mediaMeta?: {
    url: string;
    type: "image" | "video";
    size: number;
  };
  parentPostId?: string | null;
  rootPostId: string;
  postMeta: {
    likes: number;
    comments: number;
  };
  createdAt: string;
  visibility: "PUBLIC" | "FOLLOWERS";
}
```

### User
```typescript
{
  userId: string;
  username: string;
  displayName: string;
  bio?: string;
  profileImageUrl?: string;
  createdAt: string;
}
```

## Demo Data

The server initializes with demo data including:
- 3 demo users (alice, bob, charlie)
- 3 demo posts
- 2 demo comments
- Several likes

This helps you test the API immediately without creating data manually.

## Development

### Type Checking
The project uses TypeScript with strict type checking enabled. Run type check:
```bash
npx tsc --noEmit
```

### Code Structure
- All routes return JSON responses
- Error handling is centralized in the main app
- Logging uses structured logging with Pino
- In-memory storage uses Maps with helper indexes for efficient queries

## Future Enhancements

### Non-Web3
- Follow/unfollow functionality
- Direct messages
- Notifications system
- Reposts/retweets
- Search and hashtags
- Real authentication & sessions
- Database persistence (PostgreSQL, MongoDB, etc.)
- File upload for media

### Web3 Integration
See [TODO.md](./TODO.md) for detailed Web3 roadmap including:
- Wallet authentication
- Blockchain payments
- NFT features
- Smart contracts
- Decentralized storage
- Multi-chain support

## License

MIT

## Contributing

Contributions are welcome! Please read the TODO.md for planned features and open issues.
