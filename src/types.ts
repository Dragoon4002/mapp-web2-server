// User types
export interface User {
  userId: string;
  username: string;
  displayName: string;
  bio?: string;
  profileImageUrl?: string;
  createdAt: string;
}

// Post types
export type PostType = "NORMAL" | "TRADEABLE";
export type PostVisibility = "PUBLIC" | "FOLLOWERS";
export type MediaType = "image" | "video";

export interface MediaMeta {
  url: string;
  type: MediaType;
  size: number;
}

export interface PostMeta {
  likes: number;
  comments: number;
}

export interface Post {
  postId: string;
  creatorName: string;
  creatorAddress: string;
  postType: PostType;

  text?: string;
  mediaMeta?: MediaMeta;

  parentPostId?: string | null;
  rootPostId: string;

  postMeta: PostMeta;

  createdAt: string;
  visibility: PostVisibility;
}

// Like types
export interface Like {
  likeId: string;
  postId: string;
  userId: string;
  createdAt: string;
}

// API Request/Response types
export interface CreatePostRequest {
  creatorName: string;
  creatorAddress: string;
  postType: PostType;
  text?: string;
  mediaMeta?: MediaMeta;
  parentPostId?: string;
  visibility: PostVisibility;
}

export interface CreateCommentRequest {
  creatorName: string;
  creatorAddress: string;
  text?: string;
  mediaMeta?: MediaMeta;
  visibility: PostVisibility;
}

export interface LikePostRequest {
  userId: string;
}

export interface PaginationParams {
  limit?: number;
  offset?: number;
  cursor?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

export interface UserStats {
  postCount: number;
  totalLikes: number;
  followerCount: number;
  followingCount: number;
}

export interface UserProfile {
  user: User;
  stats: UserStats;
}
