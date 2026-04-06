const express = require('express');
const prisma = require('../config/prisma');
const authMiddleware = require('../middleware/auth');
const { generatePresignedUrl } = require('../utils/s3');
const redis = require('../config/redis');

const router = express.Router();


// Get Personalized Feed (Cursor-based Pagination + Personalization)
router.get('/feed', authMiddleware, async (req, res) => {
  const { cursor, take = 10 } = req.query;
  const userId = req.user.userId;

  try {
    // Check if the user is completely new (0 watch history)
    const hasHistory = await prisma.viewLog.findFirst({
      where: { userId }
    });

    if (!hasHistory && !cursor) {
      // COLD START: Trending Fallback
      const trendingVideos = await prisma.video.findMany({
        take: parseInt(take),
        where: {
          processingStatus: 'COMPLETED',
          moderationStatus: 'APPROVED'
        },
        include: {
          user: { include: { profile: true } },
          _count: { select: { likes: true, comments: true } }
        },
        // Sort by most likes to simulate "trending"
        orderBy: { likes: { _count: 'desc' } }
      });

      const nextCursor = trendingVideos.length > 0 ? trendingVideos[trendingVideos.length - 1].id : null;
      return res.status(200).json({ videos: trendingVideos, nextCursor, isTrendingFallback: true });
    }

    // 1. Get viewed videos for the current user in the last hour
    const viewedVideos = await prisma.viewLog.findMany({
      where: { userId, viewedAt: { gte: new Date(Date.now() - 3600000) } },
      select: { videoId: true }
    });
    const viewedIds = viewedVideos.map(v => v.videoId);

    // 2. Fetch non-viewed videos with cursor
    const videos = await prisma.video.findMany({
      take: parseInt(take),
      skip: cursor ? 1 : 0,
      cursor: cursor ? { id: cursor } : undefined,
      where: {
        processingStatus: 'COMPLETED',
        moderationStatus: 'APPROVED',
        id: { notIn: viewedIds }
      },
      include: {
        user: { include: { profile: true } },
        _count: { select: { likes: true, comments: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    const nextCursor = videos.length > 0 ? videos[videos.length - 1].id : null;

    res.status(200).json({ videos, nextCursor });
  } catch (error) {
    console.error('Feed error:', error);
    res.status(500).json({ error: 'Failed to fetch feed' });
  }
});

// Generate Presigned S3 URL
router.get('/presigned-url', authMiddleware, async (req, res) => {
  const { fileName, fileType } = req.query;

  if (!fileName || !fileType) {
    return res.status(400).json({ error: 'fileName and fileType are required' });
  }

  try {
    const { uploadUrl, key } = await generatePresignedUrl(fileName, fileType);
    res.status(200).json({ uploadUrl, key });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate upload URL' });
  }
});

// Upload Video Metadata
router.post('/', authMiddleware, async (req, res) => {
  const { url, thumbnailUrl, caption, duration, resolution, hashtags, privacy, musicId } = req.body;
  const userId = req.user.userId;

  try {
    const video = await prisma.video.create({
      data: {
        userId,
        url,
        thumbnailUrl,
        caption,
        duration,
        resolution,
        privacy: privacy || 'PUBLIC',
        musicId: musicId || null,
        processingStatus: 'COMPLETED', // Setting to completed for demo purposes
        hashtags: {
          create: hashtags?.map(tag => ({ tag })) || []
        }
      }
    });
    res.status(201).json(video);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create video' });
  }
});

// Get Video by ID
router.get('/:id', async (req, res) => {
  // ... (existing code)
});

// Process Video AR Metadata & Analytics
router.post('/process', authMiddleware, async (req, res) => {
  const { videoId, filterId, isBeautyFilter, overlayData } = req.body;

  try {
    const updatedVideo = await prisma.video.update({
      where: { id: videoId },
      data: {
        filterId,
        isBeautyFilter,
        overlayData // Stores JSON of text positions, stickers, etc.
      }
    });

    res.status(200).json({
      message: 'Video analytics processed successfully',
      videoId: updatedVideo.id
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process video analytics' });
  }
});

module.exports = router;
