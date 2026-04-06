const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');
const redis = require('../config/redis');
const { likeQueue } = require('../queues/likeQueue');

const router = express.Router();
const prisma = new PrismaClient();

// Toggle Follow/Unfollow User
router.post('/follow/:followingId', authMiddleware, async (req, res) => {
  const followerId = req.user.userId;
  const { followingId } = req.params;

  if (followerId === followingId) {
    return res.status(400).json({ error: 'Cannot follow yourself' });
  }

  try {
    const existingFollow = await prisma.follows.findUnique({
      where: { followerId_followingId: { followerId, followingId } }
    });

    if (existingFollow) {
      await prisma.follows.delete({
        where: { followerId_followingId: { followerId, followingId } }
      });
      return res.status(200).json({ message: 'Unfollowed' });
    } else {
      await prisma.follows.create({
        data: { followerId, followingId }
      });
      return res.status(200).json({ message: 'Followed' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Follow action failed' });
  }
});

// Toggle Like Video (High-Performance Redis + BullMQ)
router.post('/like/:videoId', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  const { videoId } = req.params;

  const redisKey = `video:${videoId}:likes`;
  const userLikeKey = `video:${videoId}:user:${userId}:liked`;

  try {
    const hasLiked = await redis.get(userLikeKey);

    if (hasLiked) {
      // Unlike
      await redis.del(userLikeKey);
      const newCount = await redis.decr(redisKey);
      
      // Enqueue job for SQL sync
      await likeQueue.add('sync-like', { userId, videoId, increment: -1 });

      return res.status(200).json({ message: 'Unliked', likesCount: newCount });
    } else {
      // Like
      await redis.set(userLikeKey, 'true');
      const newCount = await redis.incr(redisKey);

      // Enqueue job for SQL sync
      await likeQueue.add('sync-like', { userId, videoId, increment: 1 });

      return res.status(200).json({ message: 'Liked', likesCount: newCount });
    }
  } catch (error) {
    console.error('Redis like error:', error);
    res.status(500).json({ error: 'Like action failed' });
  }
});

// Add a Comment (supports nested threads)
router.post('/comment/:videoId', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  const { videoId } = req.params;
  const { content, parentId } = req.body;

  try {
    const comment = await prisma.comment.create({
      data: {
        userId,
        videoId,
        content,
        parentId // Optional for nested replies
      },
      include: {
        user: { include: { profile: true } }
      }
    });
    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ error: 'Comment action failed' });
  }
});

// Report Content or User
router.post('/report', authMiddleware, async (req, res) => {
  const reporterId = req.user.userId;
  const { targetUserId, targetVideoId, reason, description } = req.body;

  if (!targetUserId && !targetVideoId) {
    return res.status(400).json({ error: 'Must report a user or video' });
  }

  try {
    const report = await prisma.report.create({
      data: { reporterId, targetUserId, targetVideoId, reason, description }
    });
    res.status(201).json({ message: 'Report submitted', reportId: report.id });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit report' });
  }
});

// Block/Unblock a User
router.post('/block/:targetId', authMiddleware, async (req, res) => {
  const blockerId = req.user.userId;
  const { targetId } = req.params;

  if (blockerId === targetId) {
    return res.status(400).json({ error: 'Cannot block yourself' });
  }

  try {
    const existing = await prisma.block.findUnique({
      where: { blockerId_blockedId: { blockerId, blockedId: targetId } }
    });

    if (existing) {
      await prisma.block.delete({
        where: { blockerId_blockedId: { blockerId, blockedId: targetId } }
      });
      return res.status(200).json({ message: 'Unblocked' });
    }

    await prisma.block.create({ data: { blockerId, blockedId: targetId } });
    res.status(200).json({ message: 'Blocked' });
  } catch (error) {
    res.status(500).json({ error: 'Block action failed' });
  }
});

module.exports = router;
