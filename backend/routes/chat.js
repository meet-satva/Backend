const express = require('express');
const prisma = require('../config/prisma');
const authMiddleware = require('../middleware/auth');

const router = express.Router();


// Get Conversations List
router.get('/conversations', authMiddleware, async (req, res) => {
  const userId = req.user.userId;

  try {
    // Find all chat rooms the user is participating in
    const chatRooms = await prisma.chatRoom.findMany({
      where: {
        participants: {
          some: { userId }
        }
      },
      include: {
        participants: {
          include: {
            user: { select: { id: true, profile: { select: { username: true, avatarUrl: true } } } }
          }
        },
        // Fetch only the latest message for the thread preview
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      }
    });
    
    res.status(200).json({ data: chatRooms });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// Get Message History for a conversation
router.get('/messages/:conversationId', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  const { conversationId } = req.params;
  const cursor = req.query.cursor ? String(req.query.cursor) : undefined;
  const limit = 50;

  try {
    // Basic verification that user is in room
    const isParticipant = await prisma.chatParticipant.findUnique({
      where: { chatId_userId: { chatId: conversationId, userId } }
    });

    if (!isParticipant) {
      return res.status(403).json({ error: 'Not a member of this chat' });
    }

    const messages = await prisma.message.findMany({
      where: { chatId: conversationId },
      take: limit + 1,
      ...(cursor && {
        skip: 1,
        cursor: { id: cursor },
      }),
      orderBy: { createdAt: 'desc' }
    });

    let nextCursor = null;
    if (messages.length > limit) {
      const nextItem = messages.pop();
      nextCursor = nextItem.id;
    }

    res.status(200).json({ data: messages, nextCursor });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Send Message (REST fallback)
router.post('/messages', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  const { chatId, encryptedContent, nonce } = req.body;

  try {
    // Basic verification
    const isParticipant = await prisma.chatParticipant.findUnique({
      where: { chatId_userId: { chatId, userId } }
    });

    if (!isParticipant) {
      return res.status(403).json({ error: 'Not a member of this chat' });
    }

    const message = await prisma.message.create({
      data: {
        chatId,
        senderId: userId,
        encryptedContent,
        nonce
      }
    });

    // Optionally emit event if socket.io is accessible
    const io = req.app.get('socketio');
    if (io) {
      io.to(chatId).emit('new-message', message);
    }

    res.status(201).json({ message: 'Message sent via fallback API', data: message });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send message' });
  }
});

module.exports = router;
