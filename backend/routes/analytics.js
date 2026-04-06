const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Record Watch Time
router.post('/view', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  const { videoId, watchTime, sessionToken } = req.body;

  if (!videoId || watchTime === undefined) {
    return res.status(400).json({ error: 'videoId and watchTime are required' });
  }

  try {
    const video = await prisma.video.findUnique({
      where: { id: videoId },
      select: { duration: true }
    });

    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const completionRate = Math.min(watchTime / video.duration, 1.0);
    // Simple Engagement Score: Combine completion rate with some base multiplier
    const engagementScore = completionRate * 100;

    // 1. Log the view to prevent re-showing in feed
    await prisma.viewLog.create({
      data: {
        userId,
        videoId,
        sessionToken
      }
    });

    // 2. Update Algorithm Metrics (Upsert)
    await prisma.userWatchMetric.upsert({
      where: { userId_videoId: { userId, videoId } },
      update: {
        watchTime: { increment: watchTime },
        completionRate: completionRate, // Or a running average
        engagementScore: { increment: engagementScore }
      },
      create: {
        userId,
        videoId,
        watchTime,
        completionRate,
        engagementScore
      }
    });

    res.status(200).json({ message: 'View recorded' });
  } catch (error) {
    console.error('Analytics view error:', error);
    res.status(500).json({ error: 'Failed to record view' });
  }
});

module.exports = router;
