# TikTok Clone Backend Architecture Overview

This document outlines the architectural decisions and data flow for the TikTok-clone backend.

## 1. High-Level System Architecture
The system is designed for high scalability and real-time social engagement. Key components include:

- **API Layer**: Node.js with Express.js (REST).
- **Caching & Queuing**: **Redis** for high-performance "Like" counters and **BullMQ** for asynchronous database synchronization.
- **ORM**: Prisma for PostgreSQL.
- **Media Pipeline**: **AWS S3** with Presigned URLs and adaptive bitrate manifest support (HLS/DASH).
- **Real-time & Live**: **Agora RTC** for voice/video calls and streaming, **Socket.io** for signaling and broadcast interaction.
- **Security**: **Rate Limiting** (express-rate-limit) and **Refresh Token Rotation** (HTTP-only cookies).

## 2. Key Data Models & Relationships

### User & Social Graph
- **Self-referencing Many-to-Many**: Follower/Following relationships are implemented using a join table (`Follows`) allowing for efficient social graph traversal.
- **Auth Separation**: Security metadata (last login, failed attempts) is decoupled from the main `User` and `Profile` models for better isolation.

### Video Engine
- **Metadata Storage**: Stores resolution, duration, and URL.
- **Taxonomy**: Videos are tagged via `VideoHashtag` and associated with `Category` for grouped discovery.

### Social Engagement
- **Nested Comments**: Implementation using a recursive `parentId` relation in the `Comment` model. This allows for infinite nesting of conversation threads.
- **Likes & Shares**: Primary-key-constrained models to prevent duplicate reactions.

## 3. Security & End-to-End Encryption (E2EE)
For Direct Messaging, the architecture supports a hybrid encryption model:
1. **Key Exchange**: Each User has a `publicKey` stored in their Profile.
2. **Message Storage**: The `Message` model stores `encryptedContent` and a `nonce`. 
3. **Flow**: 
   - Sender retrieves Receiver's `publicKey`.
   - Sender encrypts the message content on the client side.
   - Server stores the ciphertext.
   - Receiver decrypts using their private key (stored only on the client).

## 4. Discovery & 'For You' Algorithm
The schema records granular engagement metrics:
- **UserWatchMetric**: Tracks `watchTime`, `completionRate`, and `engagementScore`.
- **UserInterest**: Maps users to `InterestTag`s with a priority/affinity score.
- **Strategy**: The Feed Algorithm periodically computes these scores to rank videos in a user's personalized 'For You' feed.

## 5. High-Performance "Like" Logic (Write-through Cache)
To handle viral traffic, we implement a decoupled liking system:
1. **Redis**: Every "Like" increments a counter in Redis instantly.
2. **Optimism**: The client receives the Redis count immediately for a zero-latency feel.
3. **BullMQ**: A background worker pulls these changes and updates the PostgreSQL `Video` likes in batches, preventing database write-locks.

## 6. Advanced Feed & Algorithm
- **Cursor Pagination**: Replaces offset pagination to ensure stable performance as the database grows.
- **Personalization**: A `ViewLog` tracks session history to ensure unique content delivery.
- **Scoring**: Future points include vector-based similarity ranking (Pinecone hook).

## 8. Real-time Communication (Agora & Socket.io)
We implement a high-availability signaling and media architecture:
1. **Agora RTC**: Used for low-latency Voice/Video calls and 'Go Live' streaming. Tokens are generated dynamically based on channel names and roles (Host vs. Audience).
2. **Socket.io Gateway**: Handles the **Signaling Handshake** (initiate, accept, reject) and ICE-candidate exchange for P2P-style calls.
3. **Live Broadcast Interaction**: Uses room-based broadcasting for real-time comments and gift animations during streams.

## 9. Camera & AR Filter Analytics
- **Filter Registry**: A central asset registry for AR filters (Beauty, Funny, 3D) stored on S3.
- **Analytics Pipeline**: The `POST /videos/process` endpoint captures the filter ID and overlay metadata to feed the creator analytics dashboard.
