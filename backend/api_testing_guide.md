# TikTok Clone API Testing Guide

This guide provides a list of all available endpoints with example request bodies for testing with tools like **Postman**, **Insomnia**, or **Thunder Client**.

> [!IMPORTANT]
> For all routes except Signup/Signin, you must include the `Authorization` header:
> `Authorization: Bearer <YOUR_JWT_TOKEN>`

---

## 1. Authentication APIs

### Signup
- **URL**: `POST /auth/signup`
- **Body**:
```json
{
  "email": "testuser@example.com",
  "password": "Password123!",
  "username": "tiktok_tester",
  "displayName": "TikTok Tester"
}
```

### Signin
- **URL**: `POST /auth/signin`
- **Body**:
```json
{
  "email": "testuser@example.com",
  "password": "Password123!"
}
```
- **Response**: Returns `accessToken` (15m) and sets `refreshToken` in an **HTTP-only cookie**.

### Refresh Token
- **URL**: `POST /auth/refresh`
- **Auth**: Cookie-based (**No Header Needed**)
- **Description**: Uses the cookie to rotationally issue a new `accessToken`.

### Sign Out
- **URL**: `POST /auth/logout`
- **Auth**: Cookie-based
- **Description**: Clears refresh token cookie and revokes it in DB.

### Sign Out All Devices
- **URL**: `POST /auth/logout-all`
- **Auth**: Required
- **Body**: `{ "userId": "user-uuid" }`

---

## 2. Video Engine APIs

### Fetch Feed (Cursor-based)
- **URL**: `GET /videos/feed?cursor=clm123...&take=10`
- **Auth**: Required
- **Response**: 
```json
{
  "videos": [...],
  "nextCursor": "uuid-of-last-video"
}
```

### Generate Presigned S3 URL
- **URL**: `GET /videos/presigned-url?fileName=dance.mp4&fileType=video/mp4`
- **Auth**: Required
- **Description**: Returns a URL for direct-to-S3 upload. Use this before calling `POST /videos`.

### Upload Video Metadata
- **URL**: `POST /videos`
- **Auth**: Required
- **Body**:
```json
{
  "url": "https://storage.googleapis.com/tiktok-clone/v123.mp4",
  "thumbnailUrl": "https://storage.googleapis.com/tiktok-clone/thumb123.jpg",
  "caption": "Check out my new dance! #dance #fun",
  "duration": 15.5,
  "resolution": "1080p",
  "hashtags": ["dance", "fun"],
  "privacy": "PUBLIC",
  "musicId": "optional-music-uuid"
}
```

### Get Video Details
- **URL**: `GET /videos/:videoId`

---

## 3. Social & Engagement APIs

### Follow/Unfollow User
- **URL**: `POST /social/follow/:userId`
- **Auth**: Required

### Like/Unlike Video (High-Performance)
- **URL**: `POST /social/like/:videoId`
- **Auth**: Required
- **Response**: 
```json
{
  "message": "Liked",
  "likesCount": 1250 
}
```
*Note: The `likesCount` is served instantly from Redis for optimistic UI updates.*

### Add Comment
- **URL**: `POST /social/comment/:videoId`
- **Auth**: Required
- **Body**:
```json
{
  "content": "This is amazing! Great moves.",
  "parentId": null 
}
```
*Note: To reply to a comment, pass the `parentId` of the original comment.*

---

## 4. Discovery & Search APIs

### Unified Search
- **URL**: `GET /search?q=dance`
- **Description**: Searches for users by username/bio and videos by hashtag/caption.

### Fetch Categories
- **URL**: `GET /search/categories`

---

## 5. Profile Management APIs

### Get Public Profile
- **URL**: `GET /profile/:username`

### Update My Profile
- **URL**: `PATCH /profile/me`
- **Auth**: Required
- **Body**:
```json
{
  "displayName": "New Name",
  "bio": "Living life one TikTok at a time.",
  "avatarUrl": "https://example.com/avatar.png"
}
```

---

## 6. Real-time Signaling & Live Streaming (Agora)

### Start Live Stream
- **URL**: `POST /live/start`
- **Auth**: Required
- **Body**: `{ "title": "My First Live!" }`
- **Response**: Returns `agoraToken`, `channelName`, and `uid`.

### Join Live Stream
- **URL**: `POST /live/join/:channelName`
- **Auth**: Required
- **Response**: Returns `agoraToken` and `uid`.

### End Live Stream
- **URL**: `POST /live/end/:streamId`
- **Auth**: Required

---

## 7. Camera Assets & AR Analytics

### Get AR Filters
- **URL**: `GET /filters`
- **Description**: Returns all active Beauty/Funny/3D filters and their S3 asset URLs.

### Process Video Metadata
- **URL**: `POST /videos/process`
- **Auth**: Required
- **Body**:
```json
{
  "videoId": "uuid-123",
  "filterId": "filter-uuid",
  "isBeautyFilter": true,
  "overlayData": { "text": "Happy Day", "pos": [10, 50] }
}
```

---

## 8. Socket.io Event Suite Expanded

### Call Signaling (1-on-1)
- **`initiate-call`**: `emit('initiate-call', { receiverId, callType: 'VIDEO', offer })`
- **`incoming-call`**: `on('incoming-call', (data) => { ... })`
- **`call-accepted`**: `emit('call-accepted', { callerId, answer })`
- **`ice-candidate`**: `emit('ice-candidate', { targetId, candidate })`

### Live Stream Interaction
- **`join-live`**: `emit('join-live', streamId)`
- **`live-comment`**: `emit('live-comment', { streamId, comment: "Hello Host!" })`
- **`live-gift`**: `emit('live-gift', { streamId, gift: { type: "ROSE", amount: 1 } })`

---

## 9. Virtual Economy & Wallet APIs

> [!IMPORTANT]
> All Wallet endpoints are protected. Ensure your `Authorization: Bearer <token>` header is set.

### Get Wallet Balance
- **URL**: `GET /wallet/balance`
- **Auth**: Required
- **Response**: `{ "balance": 150 }`

### Top Up Coins (Simulated Purchase)
- **URL**: `POST /wallet/topup`
- **Auth**: Required
- **Body**:
```json
{ "amount": 100 }
```
- **Notes**: In production, this is triggered *after* a successful Stripe/Apple Pay payment webhook.

### Send a Gift (Atomic Transaction)
- **URL**: `POST /wallet/gift`
- **Auth**: Required
- **Body**:
```json
{
  "recipientId": "host-user-uuid",
  "streamId": "live-stream-uuid",
  "type": "ROSE",
  "amount": 1
}
```
- **Gift Coin Costs**: `ROSE` = 5 coins, `DIAMOND` = 50 coins
- **Response**: `{ "message": "Gift sent successfully", "balance": 145 }`

| Gift Type | Coin Cost |
|-----------|-----------|
| ROSE      | 5         |
| DIAMOND   | 50        |

---

## 10. Analytics & Watch-Time (FYP Algorithm)

### Record Video Watch Time
- **URL**: `POST /analytics/view`
- **Auth**: Required
- **Body**:
```json
{
  "videoId": "video-uuid-here",
  "watchTime": 12.5,
  "sessionToken": "optional-session-uuid"
}
```
- **Notes**: Call this when a user swipes away or the video ends. `watchTime` is in seconds. This data directly feeds the For You Page ranking algorithm.

---

## 11. CDN & Signed URLs

### Video Playback 
- **Note**: All `url` fields returned from the backend reference **AWS CloudFront Signed URLs**.
- These URLs expire in **1 hour** for security.
- **Configuration Required**: Set `CLOUDFRONT_DOMAIN`, `CLOUDFRONT_KEY_PAIR_ID`, and `CLOUDFRONT_PRIVATE_KEY` in `.env`.

---

## 12. Background Workers (BullMQ)

These are **not HTTP endpoints** — they are background jobs triggered automatically:

| Worker | Trigger | Service |
|--------|---------|---------|
| `video-transcoding` | When a video is uploaded | **AWS MediaConvert** |
| `push-notifications` | When a host starts a live stream | **AWS SNS** |
| `like-sync` | Every 5 min to batch sync likes | **PostgreSQL** |

---

## 13. Safety & Moderation APIs

### Report Content or User
- **URL**: `POST /social/report`
- **Auth**: Required
- **Body**:
```json
{
  "targetUserId": "uuid",
  "targetVideoId": null,
  "reason": "SPAM",
  "description": "Sending fake links"
}
```

### Block User
- **URL**: `POST /social/block/:userId`
- **Auth**: Required

### Word Filtering Settings
- **URL**: `GET /profile/filter-keywords` (Fetch keywords)
- **URL**: `POST /profile/filter-keywords` (Add keyword)
- **Auth**: Required
- **Body**: `{ "word": "spam" }`

---

## 14. Notification System

### Get Notifications
- **URL**: `GET /notifications?cursor=uuid`
- **Auth**: Required

### Mark as Read
- **URL**: `PATCH /notifications/:id/read`
- **URL**: `PATCH /notifications/read-all`
- **Auth**: Required

---

## 15. Direct Messaging (Chat)

### Get Conversations List
- **URL**: `GET /chat/conversations`
- **Auth**: Required

### Get Message History
- **URL**: `GET /chat/messages/:conversationId?cursor=uuid`
- **Auth**: Required

### Send Message (REST Fallback)
- **URL**: `POST /chat/messages`
- **Auth**: Required
- **Body**:
```json
{
  "chatId": "chat-uuid",
  "encryptedContent": "base64-encrypted-str",
  "nonce": "iv-str"
}
```

---

## 16. Sound/Music APIs

### Get Trending Music
- **URL**: `GET /music/trending`

### Get Specific Track & Associated Videos
- **URL**: `GET /music/:trackId`

---

## Testing Workflow Summary

1. **Signup/Signin** to obtain `accessToken` + `refreshToken` cookie.
2. **Top Up** your wallet with `POST /wallet/topup` (100 coins).
3. **Go Live** with `POST /live/start` — followers will receive async push notifications.
4. As a viewer, `emit('join-live', streamId)` via Socket.io, then send a `live-gift`.
5. Verify `POST /wallet/gift` atomically deducted from sender and added to host.
6. After watching a video, send `POST /analytics/view` with `watchTime`.
7. On next `GET /videos/feed`, verify that already-watched videos are excluded.
8. **Signaling**: emitting `initiate-call` on Socket A triggers `incoming-call` on Socket B.
9. Use `cursor` param for infinite scroll pagination on the feed.
10. Call `POST /auth/refresh` to renew `accessToken` using the cookie when it expires.
