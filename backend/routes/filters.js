const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// Get All Active AR Filters
router.get('/', async (req, res) => {
  try {
    const filters = await prisma.aRFilter.findMany({
      where: { isActive: true },
      orderBy: { category: 'asc' }
    });
    res.status(200).json(filters);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch filters' });
  }
});

module.exports = router;
