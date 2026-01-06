# Functionality List

## Implementation Status

✅ = Completed (Non-Web3 version)
🔜 = To be implemented with Web3

---

## Twitter Post Structure: 
  ```
  {
    postId: string,
    creatorName: string,
    creatorAddress: string,
    postType: "NORMAL" | "TRADEABLE",

    text?: string,
    mediaMeta?: {
      url: string,
      type: "image" | "video",
      size: number
    },

    parentPostId?: string | null,
    rootPostId: string,

    postMeta: {
      likes
    }

    createdAt: string,
    visibility: "PUBLIC" | "FOLLOWERS"
  }
  ```

## Feed & Discovery ✅
* ✅ View global feed post list (For You)
* ✅ View explore post list
* ✅ Scroll / paginate posts
* ✅ View post engagement counts (likes, comments)
* ✅ View post creator information
* ✅ Open a post from feed

---

## Post Viewing ✅

* ✅ View specific post details
* ✅ View post content (text / media)
* ✅ View immediate child posts (comments)
* ✅ View parent post chain (predecessors)
* ✅ Navigate between parent and child posts
* ✅ View post creation time
* ✅ View post type (normal / tradeable)

---

## Post Creation ✅

* ✅ Create a root post
* ✅ Create a child post (comment)
* ✅ Add text content
* ✅ Add media content (image / video)
* ✅ Choose post visibility
* ✅ Choose post type (normal / tradeable)

---

## Post Interaction ✅

* ✅ Like a post
* ✅ Comment on a post
* ✅ View comment count on a post
* ✅ View like count on a post

---

## Profile ✅

* ✅ View own profile
* ✅ View another user's profile
* ✅ View user's post list (root + child posts)
* ✅ View basic user statistics (post count, total likes)

---

## Navigation ✅

* ✅ Navigate between feed, explore, and profile pages
* ✅ Open post detail page from any list

---

## Tradeable Post (Flag Only – No Payments Yet) ✅

* ✅ View whether a post is tradeable
* ✅ View creator wallet address (read-only)
* ✅ View placeholder UI for future monetization

---

## Future Features - Non-Web3

* Follow / unfollow users
* Direct messages
* Notifications
* Reposts / retweets
* Bookmarks
* Lists
* Search functionality
* Hashtags
* Mentions
* Media upload handling
* User authentication & sessions

---

## 🔜 Web3 Features to Implement

### Wallet Integration
* Connect wallet (MetaMask, WalletConnect, etc.)
* Sign messages with wallet for authentication
* Display wallet address as user identifier
* Switch between multiple wallets
* Disconnect wallet

### Blockchain Payments & Monetization
* Purchase tradeable posts with cryptocurrency
* Set price for tradeable posts
* Escrow system for post transactions
* Transfer ownership of tradeable posts
* View transaction history
* Gas fee estimation and display

### Token Economics
* Create/mint tokens for tradeable posts (ERC-721 or ERC-1155)
* Token swaps integration (DEX integration)
* Token gating for premium content
* Staking mechanisms for community rewards
* Governance tokens for platform decisions

### Revenue Sharing
* Revenue split between creator and platform
* Royalty payments on secondary sales
* Automatic distribution of earnings
* Creator earnings dashboard
* Withdrawals to wallet

### Smart Contract Integration
* Deploy smart contracts for post ownership
* Verify post authenticity on-chain
* Immutable post metadata storage (IPFS)
* On-chain verification of engagement metrics
* Decentralized content moderation via DAO

### NFT Features
* Display NFT avatars and profile pictures
* Showcase NFT collections on profile
* Verify NFT ownership
* Tradeable post as NFT with metadata
* NFT marketplace integration

### Decentralized Storage
* IPFS integration for media storage
* Arweave for permanent post storage
* Decentralized identity (DID)
* ENS (Ethereum Name Service) support

### Advanced Web3 Features
* Multi-chain support (Ethereum, Polygon, Solana, etc.)
* Cross-chain bridging
* Layer 2 scaling solutions integration
* Gasless transactions (meta-transactions)
* Social tokens for creators
* Tipping with cryptocurrency
* Subscription models with crypto payments

---

## API Endpoints Implemented

### Feed & Discovery
- `GET /api/feed` - Get global feed with pagination
- `GET /api/feed/explore` - Get explore feed sorted by engagement

### Posts
- `GET /api/posts/:postId` - Get specific post
- `GET /api/posts/:postId/comments` - Get post comments
- `GET /api/posts/:postId/parents` - Get parent chain
- `POST /api/posts` - Create new post
- `POST /api/posts/:postId/comments` - Create comment

### Interactions
- `POST /api/posts/:postId/like` - Like a post
- `DELETE /api/posts/:postId/like` - Unlike a post
- `GET /api/posts/:postId/liked` - Check if user liked post
- `GET /api/posts/:postId/engagement` - Get engagement stats

### Profile
- `GET /api/users` - Get all users
- `GET /api/users/:identifier` - Get user profile
- `GET /api/users/:identifier/posts` - Get user's posts
- `GET /api/users/:identifier/stats` - Get user statistics
