import { Post, User, Like } from './types';
import { randomUUID } from 'crypto';

// In-memory data stores
const posts = new Map<string, Post>();
const users = new Map<string, User>();
const likes = new Map<string, Like>();

// Helper indexes for efficient queries
const userPosts = new Map<string, Set<string>>(); // userId -> Set of postIds
const postLikes = new Map<string, Set<string>>(); // postId -> Set of userIds who liked
const postChildren = new Map<string, Set<string>>(); // postId -> Set of child postIds

// User operations
export function createUser(user: Omit<User, 'userId' | 'createdAt'>): User {
  const userId = randomUUID();
  const newUser: User = {
    ...user,
    userId,
    createdAt: new Date().toISOString(),
  };
  users.set(userId, newUser);
  userPosts.set(userId, new Set());
  return newUser;
}

export function getUserById(userId: string): User | undefined {
  return users.get(userId);
}

export function getUserByUsername(username: string): User | undefined {
  return Array.from(users.values()).find(u => u.username === username);
}

export function getAllUsers(): User[] {
  return Array.from(users.values());
}

// Post operations
export function createPost(post: Omit<Post, 'postId' | 'createdAt' | 'postMeta'>): Post {
  const postId = randomUUID();
  const newPost: Post = {
    ...post,
    postId,
    createdAt: new Date().toISOString(),
    postMeta: {
      likes: 0,
      comments: 0,
    },
  };

  posts.set(postId, newPost);

  // Update indexes
  const userPostSet = userPosts.get(post.creatorAddress) || new Set();
  userPostSet.add(postId);
  userPosts.set(post.creatorAddress, userPostSet);

  // If this is a comment, update parent's comment count
  if (post.parentPostId) {
    const parentPost = posts.get(post.parentPostId);
    if (parentPost) {
      parentPost.postMeta.comments++;

      // Add to children index
      const childrenSet = postChildren.get(post.parentPostId) || new Set();
      childrenSet.add(postId);
      postChildren.set(post.parentPostId, childrenSet);
    }
  }

  return newPost;
}

export function getPostById(postId: string): Post | undefined {
  return posts.get(postId);
}

export function getAllPosts(): Post[] {
  return Array.from(posts.values());
}

export function getPostsByUser(userId: string): Post[] {
  const postIds = userPosts.get(userId);
  if (!postIds) return [];

  return Array.from(postIds)
    .map(id => posts.get(id))
    .filter((p): p is Post => p !== undefined);
}

export function getChildPosts(postId: string): Post[] {
  const childIds = postChildren.get(postId);
  if (!childIds) return [];

  return Array.from(childIds)
    .map(id => posts.get(id))
    .filter((p): p is Post => p !== undefined)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getParentChain(postId: string): Post[] {
  const chain: Post[] = [];
  let currentPost = posts.get(postId);

  while (currentPost && currentPost.parentPostId) {
    const parent = posts.get(currentPost.parentPostId);
    if (parent) {
      chain.push(parent);
      currentPost = parent;
    } else {
      break;
    }
  }

  return chain.reverse(); // Return from root to immediate parent
}

export function getRootPosts(): Post[] {
  return Array.from(posts.values())
    .filter(p => !p.parentPostId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// Like operations
export function addLike(postId: string, userId: string): Like | null {
  // Check if already liked
  const postLikeSet = postLikes.get(postId) || new Set();
  if (postLikeSet.has(userId)) {
    return null; // Already liked
  }

  const likeId = randomUUID();
  const like: Like = {
    likeId,
    postId,
    userId,
    createdAt: new Date().toISOString(),
  };

  likes.set(likeId, like);
  postLikeSet.add(userId);
  postLikes.set(postId, postLikeSet);

  // Update post like count
  const post = posts.get(postId);
  if (post) {
    post.postMeta.likes++;
  }

  return like;
}

export function removeLike(postId: string, userId: string): boolean {
  const postLikeSet = postLikes.get(postId);
  if (!postLikeSet || !postLikeSet.has(userId)) {
    return false; // Not liked
  }

  // Find and remove the like
  const like = Array.from(likes.values()).find(
    l => l.postId === postId && l.userId === userId
  );

  if (like) {
    likes.delete(like.likeId);
    postLikeSet.delete(userId);

    // Update post like count
    const post = posts.get(postId);
    if (post) {
      post.postMeta.likes = Math.max(0, post.postMeta.likes - 1);
    }

    return true;
  }

  return false;
}

export function hasUserLikedPost(postId: string, userId: string): boolean {
  const postLikeSet = postLikes.get(postId);
  return postLikeSet ? postLikeSet.has(userId) : false;
}

export function getLikeCountForPost(postId: string): number {
  const post = posts.get(postId);
  return post ? post.postMeta.likes : 0;
}

// Stats operations
export function getUserStats(userId: string) {
  const userPostIds = userPosts.get(userId) || new Set();
  const postCount = userPostIds.size;

  // Calculate total likes across all user posts
  let totalLikes = 0;
  for (const postId of userPostIds) {
    const post = posts.get(postId);
    if (post) {
      totalLikes += post.postMeta.likes;
    }
  }

  return {
    postCount,
    totalLikes,
    followerCount: 0, // Not implemented yet
    followingCount: 0, // Not implemented yet
  };
}

// Initialize with some demo data
export function initializeDemoData() {
  // Create demo users
  const user1 = createUser({
    username: 'alice',
    displayName: 'Alice Johnson',
    bio: 'Software developer and tech enthusiast',
    profileImageUrl: 'https://i.pravatar.cc/150?u=alice',
  });

  const user2 = createUser({
    username: 'bob',
    displayName: 'Bob Smith',
    bio: 'Digital artist and creator',
    profileImageUrl: 'https://i.pravatar.cc/150?u=bob',
  });

  const user3 = createUser({
    username: 'charlie',
    displayName: 'Charlie Brown',
    bio: 'Writer and photographer',
    profileImageUrl: 'https://i.pravatar.cc/150?u=charlie',
  });

  const user4 = createUser({
    username: 'defi_whale',
    displayName: 'DeFi Whale',
    bio: 'Mantle ecosystem builder | Web3 investor | 100x or nothing',
    profileImageUrl: 'https://i.pravatar.cc/150?u=defi_whale',
  });

  const user5 = createUser({
    username: 'nft_collector',
    displayName: 'NFT Collector',
    bio: 'Collecting the finest digital art | Mantle NFT enthusiast',
    profileImageUrl: 'https://i.pravatar.cc/150?u=nft_collector',
  });

  const user6 = createUser({
    username: 'crypto_trader',
    displayName: 'Crypto Trader',
    bio: 'Full-time trader | Technical analysis | Risk management',
    profileImageUrl: 'https://i.pravatar.cc/150?u=crypto_trader',
  });

  const user7 = createUser({
    username: 'mantle_dev',
    displayName: 'Mantle Developer',
    bio: 'Building on Mantle Network | Smart contracts | dApps',
    profileImageUrl: 'https://i.pravatar.cc/150?u=mantle_dev',
  });

  const user8 = createUser({
    username: 'web3_designer',
    displayName: 'Web3 Designer',
    bio: 'UI/UX for Web3 | Making crypto beautiful',
    profileImageUrl: 'https://i.pravatar.cc/150?u=web3_designer',
  });

  // Create demo posts
  const post1 = createPost({
    creatorName: user1.username,
    creatorAddress: user1.userId,
    postType: 'NORMAL',
    text: 'Just launched my new TypeScript project! 🚀',
    rootPostId: '',
    visibility: 'PUBLIC',
  });
  post1.rootPostId = post1.postId;

  const post2 = createPost({
    creatorName: user2.username,
    creatorAddress: user2.userId,
    postType: 'TRADEABLE',
    text: 'Check out my latest digital artwork!',
    mediaMeta: {
      url: 'https://picsum.photos/800/600?random=1',
      type: 'image',
      size: 2048000,
    },
    rootPostId: '',
    visibility: 'PUBLIC',
  });
  post2.rootPostId = post2.postId;

  const post3 = createPost({
    creatorName: user3.username,
    creatorAddress: user3.userId,
    postType: 'NORMAL',
    text: 'Beautiful sunset today 🌅',
    mediaMeta: {
      url: 'https://picsum.photos/800/600?random=2',
      type: 'image',
      size: 1500000,
    },
    rootPostId: '',
    visibility: 'PUBLIC',
  });
  post3.rootPostId = post3.postId;

  const post4 = createPost({
    creatorName: user4.username,
    creatorAddress: user4.userId,
    postType: 'TRADEABLE',
    text: '$MNT is looking incredibly bullish! The Mantle ecosystem is growing faster than ever. Just bridged another 50 ETH to the network. Who else is accumulating? 📈',
    rootPostId: '',
    visibility: 'PUBLIC',
  });
  post4.rootPostId = post4.postId;

  const post5 = createPost({
    creatorName: user5.username,
    creatorAddress: user5.userId,
    postType: 'TRADEABLE',
    text: 'Just minted this exclusive Mantle OG NFT! Only 100 in existence. Floor price already at 2 ETH 🔥',
    mediaMeta: {
      url: 'https://picsum.photos/800/800?random=3',
      type: 'image',
      size: 3000000,
    },
    rootPostId: '',
    visibility: 'PUBLIC',
  });
  post5.rootPostId = post5.postId;

  const post6 = createPost({
    creatorName: user6.username,
    creatorAddress: user6.userId,
    postType: 'NORMAL',
    text: 'Daily trading update: Entered a long position on $MNT at $0.42. Target: $0.55. Stop loss: $0.38. Risk/reward looking solid. DYOR, NFA.',
    rootPostId: '',
    visibility: 'PUBLIC',
  });
  post6.rootPostId = post6.postId;

  const post7 = createPost({
    creatorName: user7.username,
    creatorAddress: user7.userId,
    postType: 'NORMAL',
    text: 'Just deployed a new smart contract on Mantle testnet! Gas fees are incredibly low compared to L1. Testing our new DeFi protocol - launch coming soon! 🛠️',
    rootPostId: '',
    visibility: 'PUBLIC',
  });
  post7.rootPostId = post7.postId;

  const post8 = createPost({
    creatorName: user8.username,
    creatorAddress: user8.userId,
    postType: 'TRADEABLE',
    text: 'New UI design for a Mantle-based DEX! Clean, minimal, and user-friendly. What do you think? 💜',
    mediaMeta: {
      url: 'https://picsum.photos/1200/800?random=4',
      type: 'image',
      size: 2500000,
    },
    rootPostId: '',
    visibility: 'PUBLIC',
  });
  post8.rootPostId = post8.postId;

  const post9 = createPost({
    creatorName: user4.username,
    creatorAddress: user4.userId,
    postType: 'NORMAL',
    text: 'Thread 🧵: Why Mantle Network is the most underrated L2 right now...\n\n1/ Low gas fees (we\'re talking cents, not dollars)\n2/ EVM compatible - easy to port dApps\n3/ Strong treasury backing\n4/ Growing ecosystem daily',
    rootPostId: '',
    visibility: 'PUBLIC',
  });
  post9.rootPostId = post9.postId;

  const post10 = createPost({
    creatorName: user1.username,
    creatorAddress: user1.userId,
    postType: 'NORMAL',
    text: 'Finally got my Expo app connecting to a local server over the network! Hot tip: use 0.0.0.0 binding and your local IP. Game changer for mobile development 📱',
    rootPostId: '',
    visibility: 'PUBLIC',
  });
  post10.rootPostId = post10.postId;

  const post11 = createPost({
    creatorName: user6.username,
    creatorAddress: user6.userId,
    postType: 'TRADEABLE',
    text: 'Market alpha: Major protocol launching on Mantle next week. Can\'t say which one but it\'s going to be huge. Get your $MNT ready 👀',
    rootPostId: '',
    visibility: 'PUBLIC',
  });
  post11.rootPostId = post11.postId;

  const post12 = createPost({
    creatorName: user5.username,
    creatorAddress: user5.userId,
    postType: 'NORMAL',
    text: 'My NFT portfolio on Mantle:\n\n- Mantle OG: 5 pieces\n- Journey NFTs: 12 pieces  \n- Early Builder Badge: 1\n\nTotal floor value: 15.3 ETH\n\nPatience pays off in Web3 💎',
    rootPostId: '',
    visibility: 'PUBLIC',
  });
  post12.rootPostId = post12.postId;

  // Create demo comments
  const comment1 = createPost({
    creatorName: user2.username,
    creatorAddress: user2.userId,
    postType: 'NORMAL',
    text: 'Congrats Alice! Would love to hear more about it.',
    parentPostId: post1.postId,
    rootPostId: post1.postId,
    visibility: 'PUBLIC',
  });

  const comment2 = createPost({
    creatorName: user3.username,
    creatorAddress: user3.userId,
    postType: 'NORMAL',
    text: 'This looks amazing! Love the colors.',
    parentPostId: post2.postId,
    rootPostId: post2.postId,
    visibility: 'PUBLIC',
  });

  const comment3 = createPost({
    creatorName: user6.username,
    creatorAddress: user6.userId,
    postType: 'NORMAL',
    text: 'Been accumulating since $0.30. This is the way! 🚀',
    parentPostId: post4.postId,
    rootPostId: post4.postId,
    visibility: 'PUBLIC',
  });

  const comment4 = createPost({
    creatorName: user7.username,
    creatorAddress: user7.userId,
    postType: 'NORMAL',
    text: 'The tokenomics are solid. Long-term hold for sure.',
    parentPostId: post4.postId,
    rootPostId: post4.postId,
    visibility: 'PUBLIC',
  });

  const comment5 = createPost({
    creatorName: user4.username,
    creatorAddress: user4.userId,
    postType: 'NORMAL',
    text: 'That\'s a beautiful piece! Where can I bid?',
    parentPostId: post5.postId,
    rootPostId: post5.postId,
    visibility: 'PUBLIC',
  });

  const comment6 = createPost({
    creatorName: user1.username,
    creatorAddress: user1.userId,
    postType: 'NORMAL',
    text: 'Great analysis! Following this trade 📊',
    parentPostId: post6.postId,
    rootPostId: post6.postId,
    visibility: 'PUBLIC',
  });

  const comment7 = createPost({
    creatorName: user8.username,
    creatorAddress: user8.userId,
    postType: 'NORMAL',
    text: 'Would love to help with the UI! DM me 🎨',
    parentPostId: post7.postId,
    rootPostId: post7.postId,
    visibility: 'PUBLIC',
  });

  const comment8 = createPost({
    creatorName: user5.username,
    creatorAddress: user5.userId,
    postType: 'NORMAL',
    text: 'This is clean! Love the dark mode vibes 💜',
    parentPostId: post8.postId,
    rootPostId: post8.postId,
    visibility: 'PUBLIC',
  });

  const comment9 = createPost({
    creatorName: user3.username,
    creatorAddress: user3.userId,
    postType: 'NORMAL',
    text: 'Thanks for sharing this! Super helpful for beginners.',
    parentPostId: post9.postId,
    rootPostId: post9.postId,
    visibility: 'PUBLIC',
  });

  const comment10 = createPost({
    creatorName: user7.username,
    creatorAddress: user7.userId,
    postType: 'NORMAL',
    text: 'Nice tip! Been struggling with this exact issue.',
    parentPostId: post10.postId,
    rootPostId: post10.postId,
    visibility: 'PUBLIC',
  });

  // Add lots of likes for engagement
  // Post 1 likes
  addLike(post1.postId, user2.userId);
  addLike(post1.postId, user3.userId);
  addLike(post1.postId, user4.userId);

  // Post 2 likes
  addLike(post2.postId, user1.userId);
  addLike(post2.postId, user3.userId);
  addLike(post2.postId, user5.userId);
  addLike(post2.postId, user8.userId);

  // Post 3 likes
  addLike(post3.postId, user1.userId);
  addLike(post3.postId, user2.userId);

  // Post 4 likes (popular DeFi post)
  addLike(post4.postId, user1.userId);
  addLike(post4.postId, user2.userId);
  addLike(post4.postId, user3.userId);
  addLike(post4.postId, user5.userId);
  addLike(post4.postId, user6.userId);
  addLike(post4.postId, user7.userId);
  addLike(post4.postId, user8.userId);

  // Post 5 likes (NFT post)
  addLike(post5.postId, user1.userId);
  addLike(post5.postId, user2.userId);
  addLike(post5.postId, user4.userId);
  addLike(post5.postId, user6.userId);
  addLike(post5.postId, user8.userId);

  // Post 6 likes (trading post)
  addLike(post6.postId, user1.userId);
  addLike(post6.postId, user4.userId);
  addLike(post6.postId, user7.userId);

  // Post 7 likes (dev post)
  addLike(post7.postId, user1.userId);
  addLike(post7.postId, user4.userId);
  addLike(post7.postId, user5.userId);
  addLike(post7.postId, user8.userId);

  // Post 8 likes (design post)
  addLike(post8.postId, user1.userId);
  addLike(post8.postId, user2.userId);
  addLike(post8.postId, user3.userId);
  addLike(post8.postId, user4.userId);
  addLike(post8.postId, user5.userId);
  addLike(post8.postId, user7.userId);

  // Post 9 likes (thread)
  addLike(post9.postId, user1.userId);
  addLike(post9.postId, user5.userId);
  addLike(post9.postId, user6.userId);
  addLike(post9.postId, user7.userId);
  addLike(post9.postId, user8.userId);

  // Post 10 likes
  addLike(post10.postId, user3.userId);
  addLike(post10.postId, user7.userId);

  // Post 11 likes (alpha post)
  addLike(post11.postId, user1.userId);
  addLike(post11.postId, user2.userId);
  addLike(post11.postId, user4.userId);
  addLike(post11.postId, user5.userId);
  addLike(post11.postId, user7.userId);
  addLike(post11.postId, user8.userId);

  // Post 12 likes
  addLike(post12.postId, user2.userId);
  addLike(post12.postId, user4.userId);
  addLike(post12.postId, user6.userId);

  // Like some comments too
  addLike(comment3.postId, user4.userId);
  addLike(comment4.postId, user6.userId);
  addLike(comment5.postId, user5.userId);
  addLike(comment8.postId, user8.userId);

  console.log('Demo data initialized successfully');
  console.log(`Created ${getAllUsers().length} users`);
  console.log(`Created ${getAllPosts().length} posts (including comments)`);
  console.log(`Created ${getRootPosts().length} root posts`);
}
