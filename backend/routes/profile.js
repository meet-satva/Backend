const express = require('express');
const prisma = require('../config/prisma');
const authMiddleware = require('../middleware/auth');
const { cleanupQueue } = require('../workers/cleanupWorker');

const router = express.Router();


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

// Filter Keywords Settings
router.get('/filter-keywords', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  try {
    const filters = await prisma.filteredWord.findMany({
      where: { userId },
      select: { word: true, id: true }
    });
    res.status(200).json({ data: filters });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch filters' });
  }
});

router.post('/filter-keywords', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  const { word } = req.body;
  if (!word) return res.status(400).json({ error: 'Word required' });
  try {
    const filter = await prisma.filteredWord.create({
      data: { userId, word: word.toLowerCase() }
    });
    res.status(201).json(filter);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add filter word' });
  }
});

module.exports = router;
