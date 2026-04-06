const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');
const { cleanupQueue } = require('../workers/cleanupWorker');

const router = express.Router();
const prisma = new PrismaClient();

// Get Public Profile by Username
router.get('/:username', async (req, res) => {
  const { username } = req.params;

  try {
    const profile = await prisma.profile.findUnique({
      where: { username },
      include: {
        user: {
          include: {
            videos: {
              where: { processingStatus: 'COMPLETED' },
              orderBy: { createdAt: 'desc' }
            },
            _count: {
              select: { followers: true, following: true, videos: true }
            }
          }
        }
      }
    });

    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    
    res.status(200).json({
      ...profile,
      followersCount: profile.user._count.followers,
      followingCount: profile.user._count.following,
      videosCount: profile.user._count.videos,
      videos: profile.user.videos
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update Own Profile
router.patch('/me', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  const { displayName, bio, avatarUrl } = req.body;

  try {
    const updatedProfile = await prisma.profile.update({
      where: { userId },
      data: { displayName, bio, avatarUrl }
    });
    res.status(200).json(updatedProfile);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// GDPR/CCPA: Delete My Account
router.delete('/me', authMiddleware, async (req, res) => {
  const userId = req.user.userId;

  try {
    // Soft delete: mark as deleted, anonymize PII
    await prisma.user.update({
      where: { id: userId },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        email: `deleted_${userId}@removed.com`,
        password: 'DELETED'
      }
    });

    // Queue background job to purge S3 videos and Redis cache
    await cleanupQueue.add('gdpr-purge', { userId });

    res.status(200).json({ message: 'Account scheduled for deletion' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

module.exports = router;
