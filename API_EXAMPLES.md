# API Testing Examples

This file contains example curl commands to test all API endpoints.

## Prerequisites

Make sure the server is running:
```bash
npm run dev
```

## Feed & Discovery

### Get Global Feed
```bash
curl http://localhost:3000/api/feed
```

### Get Global Feed with Pagination
```bash
curl "http://localhost:3000/api/feed?limit=10&offset=0"
```

### Get Explore Feed
```bash
curl http://localhost:3000/api/feed/explore
```

## Posts

### Create a New Post
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "creatorName": "alice",
    "creatorAddress": "user-id-here",
    "postType": "NORMAL",
    "text": "Hello world from the API",
    "visibility": "PUBLIC"
  }'
```

### Create a Tradeable Post
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "creatorName": "alice",
    "creatorAddress": "user-id-here",
    "postType": "TRADEABLE",
    "text": "This is a tradeable post",
    "visibility": "PUBLIC"
  }'
```

### Get Specific Post
```bash
# Replace POST_ID with actual post ID
curl http://localhost:3000/api/posts/POST_ID
```

### Get Post Comments
```bash
# Replace POST_ID with actual post ID
curl http://localhost:3000/api/posts/POST_ID/comments
```

### Create a Comment
```bash
# Replace POST_ID with actual post ID
curl -X POST http://localhost:3000/api/posts/POST_ID/comments \
  -H "Content-Type: application/json" \
  -d '{
    "creatorName": "bob",
    "creatorAddress": "user-id-here",
    "text": "Great post!",
    "visibility": "PUBLIC"
  }'
```

### Get Parent Chain
```bash
# Replace POST_ID with actual post ID
curl http://localhost:3000/api/posts/POST_ID/parents
```

## Interactions

### Like a Post
```bash
# Replace POST_ID with actual post ID
curl -X POST http://localhost:3000/api/posts/POST_ID/like \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-id-here"
  }'
```

### Unlike a Post
```bash
# Replace POST_ID and USER_ID with actual values
curl -X DELETE "http://localhost:3000/api/posts/POST_ID/like?userId=USER_ID"
```

### Check if User Liked a Post
```bash
# Replace POST_ID and USER_ID with actual values
curl "http://localhost:3000/api/posts/POST_ID/liked?userId=USER_ID"
```

### Get Engagement Stats
```bash
# Replace POST_ID with actual post ID
curl http://localhost:3000/api/posts/POST_ID/engagement
```

## Profile

### Get All Users
```bash
curl http://localhost:3000/api/users
```

### Get User Profile by Username
```bash
curl http://localhost:3000/api/users/alice
```

### Get User Profile by ID
```bash
# Replace USER_ID with actual user ID
curl http://localhost:3000/api/users/USER_ID
```

### Get User's Posts
```bash
curl http://localhost:3000/api/users/alice/posts
```

### Get User Statistics
```bash
curl http://localhost:3000/api/users/alice/stats
```

## Full Workflow Example

Here's a complete workflow to test the API:

```bash
# 1. Get all users to find user IDs
curl http://localhost:3000/api/users

# 2. Create a new post (save the returned postId)
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "creatorName": "alice",
    "creatorAddress": "da03c448-7f36-40c1-b3ce-8b36cc0c0d9b",
    "postType": "NORMAL",
    "text": "My first API post",
    "visibility": "PUBLIC"
  }'

# 3. Like the post (use postId from step 2)
curl -X POST http://localhost:3000/api/posts/POST_ID/like \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "ceed88af-bed7-43a7-a18c-aa32341dac03"
  }'

# 4. Add a comment
curl -X POST http://localhost:3000/api/posts/POST_ID/comments \
  -H "Content-Type: application/json" \
  -d '{
    "creatorName": "bob",
    "creatorAddress": "ceed88af-bed7-43a7-a18c-aa32341dac03",
    "text": "Nice post!",
    "visibility": "PUBLIC"
  }'

# 5. Get the post with all its data
curl http://localhost:3000/api/posts/POST_ID

# 6. Get engagement stats
curl http://localhost:3000/api/posts/POST_ID/engagement

# 7. Get all comments
curl http://localhost:3000/api/posts/POST_ID/comments

# 8. View the feed
curl http://localhost:3000/api/feed

# 9. View user profile
curl http://localhost:3000/api/users/alice
```

## Using httpie (Alternative to curl)

If you have httpie installed, here are some prettier examples:

```bash
# Get feed
http GET localhost:3000/api/feed

# Create post
http POST localhost:3000/api/posts \
  creatorName=alice \
  creatorAddress=user-id \
  postType=NORMAL \
  text="Hello from httpie" \
  visibility=PUBLIC

# Like post
http POST localhost:3000/api/posts/POST_ID/like \
  userId=user-id

# Get user profile
http GET localhost:3000/api/users/alice
```

## Testing with Postman or Insomnia

You can import these examples into Postman or Insomnia by:

1. Creating a new collection
2. Adding the base URL: `http://localhost:3000`
3. Creating requests for each endpoint
4. Using the JSON payloads from the examples above

## Notes

- All demo user IDs are generated automatically when the server starts
- Use `GET /api/users` to see the actual user IDs
- Post IDs are UUIDs generated when creating posts
- The server uses in-memory storage, so all data is lost when the server restarts
