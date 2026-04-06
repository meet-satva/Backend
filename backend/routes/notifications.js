const express = require('express');
const prisma = require('../config/prisma');
const authMiddleware = require('../middleware/auth');

const router = express.Router();


// Get Notifications with pagination
router.get('/', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  const cursor = req.query.cursor ? String(req.query.cursor) : undefined;
  const limit = 20;

  try {
    const notifications = await prisma.notification.findMany({
      where: { recipientId: userId },
      take: limit + 1, // Fetch one extra to know if there's a next page
      ...(cursor && {
        skip: 1,
        cursor: { id: cursor },
      }),
      orderBy: { createdAt: 'desc' },
      include: {
        recipient: { select: { id: true, profile: { select: { username: true } } } }
      }
    });

    let nextCursor = null;
    if (notifications.length > limit) {
      const nextItem = notifications.pop();
      nextCursor = nextItem.id;
    }

    res.status(200).json({ data: notifications, nextCursor });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Mark single notification as read
router.patch('/:id/read', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  const { id } = req.params;

  try {
    await prisma.notification.updateMany({
      where: { id, recipientId: userId },
      data: { isRead: true }
    });
    res.status(200).json({ message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

// Mark all notifications as read
router.patch('/read-all', authMiddleware, async (req, res) => {
  const userId = req.user.userId;

  try {
    await prisma.notification.updateMany({
      where: { recipientId: userId, isRead: false },
      data: { isRead: true }
    });
    res.status(200).json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update notifications' });
  }
});

module.exports = router;
