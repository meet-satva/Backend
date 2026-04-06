const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// Unified Search (Users and Hashtags)
router.get('/', async (req, res) => {
  const { q } = req.query;

  if (!q) return res.status(400).json({ error: 'Search query is required' });

  try {
    const [users, videos] = await Promise.all([
      // Search Users by Username, DisplayName, Bio
      prisma.profile.findMany({
        where: {
          OR: [
            { username: { contains: q, mode: 'insensitive' } },
            { displayName: { contains: q, mode: 'insensitive' } },
            { bio: { contains: q, mode: 'insensitive' } }
          ]
        },
        take: 10
      }),
      // Search Videos by Hashtags or Captions
      prisma.video.findMany({
        where: {
          OR: [
            { hashtags: { some: { tag: { contains: q, mode: 'insensitive' } } } },
            { caption: { contains: q, mode: 'insensitive' } }
          ]
        },
        include: { user: { include: { profile: true } } },
        take: 10
      })
    ]);

    res.status(200).json({ users, videos });
  } catch (error) {
    res.status(500).json({ error: 'Search action failed' });
  }
});

// Fetch All Categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await prisma.category.findMany();
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

module.exports = router;
