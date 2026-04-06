const express = require('express');
const prisma = require('../config/prisma');
const authMiddleware = require('../middleware/auth');

const router = express.Router();


// Get Trending Music
router.get('/trending', async (req, res) => {
  try {
    const trendingTracks = await prisma.musicTrack.findMany({
      where: { isTrending: true },
      take: 20,
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ data: trendingTracks });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load trending music' });
  }
});

// Get Specific Music Track and Videos
router.get('/:trackId', async (req, res) => {
  const { trackId } = req.params;
  try {
    const track = await prisma.musicTrack.findUnique({
      where: { id: trackId },
      include: {
        videos: {
          take: 30, // Get top 30 videos using this track
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { profile: { select: { username: true, avatarUrl: true } } } }
          }
        }
      }
    });
    
    if (!track) return res.status(404).json({ error: 'Track not found' });
    res.status(200).json({ data: track });
  } catch (error) {
    res.status(500).json({ error: 'Failed to load music track' });
  }
});

module.exports = router;
