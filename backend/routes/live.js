const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');
const { generateAgoraToken } = require('../utils/agora');
const { RtcRole } = require('agora-access-token');
const { v4: uuidv4 } = require('uuid');
const { notificationQueue } = require('../workers/notificationWorker');

const router = express.Router();
const prisma = new PrismaClient();

// Start Live Stream
router.post('/start', authMiddleware, async (req, res) => {
  const hostId = req.user.userId;
  const { title } = req.body;
  const channelName = `stream_${uuidv4().substring(0, 8)}`;
  
  try {
    // Generate host token (publisher role)
    // Using a random integer for UID or hostId mapping
    const uid = Math.floor(Math.random() * 100000); 
    const token = generateAgoraToken(channelName, uid, RtcRole.PUBLISHER);

    const stream = await prisma.liveStream.create({
      data: {
        hostId,
        title,
        channelName,
        agoraToken: token
      }
    });

    res.status(201).json({ stream, agoraToken: token, uid, channelName });

    // Notify all followers asynchronously (non-blocking)
    const followers = await prisma.follows.findMany({
      where: { followingId: hostId },
      select: { followerId: true }
    });
    for (const f of followers) {
      await notificationQueue.add('live-notify', {
        recipientId: f.followerId,
        title: 'Someone is Live! 🔴',
        message: `${title} — tap to join now!`
      });
    }
  } catch (error) {
    console.error('Start live error:', error);
    res.status(500).json({ error: 'Failed to start live stream' });
  }
});

// Join Live Stream
router.post('/join/:channelName', authMiddleware, async (req, res) => {
  const { channelName } = req.params;
  const userId = req.user.userId;

  try {
    const stream = await prisma.liveStream.findUnique({
      where: { channelName, isLive: true }
    });

    if (!stream) {
      return res.status(404).json({ error: 'Stream not found or ended' });
    }

    // Increment viewer count
    await prisma.liveStream.update({
      where: { id: stream.id },
      data: { viewerCount: { increment: 1 } }
    });

    // Generate viewer token (subscriber role)
    const uid = Math.floor(Math.random() * 100000);
    const token = generateAgoraToken(channelName, uid, RtcRole.SUBSCRIBER);

    res.status(200).json({ 
      stream, 
      agoraToken: token, 
      uid 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to join live stream' });
  }
});

// End Live Stream
router.post('/end/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const hostId = req.user.userId;

  try {
    const stream = await prisma.liveStream.findUnique({ where: { id } });

    if (!stream || stream.hostId !== hostId) {
      return res.status(403).json({ error: 'Unauthorized to end this stream' });
    }

    await prisma.liveStream.update({
      where: { id },
      data: { isLive: false, endedAt: new Date() }
    });

    res.status(200).json({ message: 'Stream ended successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to end live stream' });
  }
});

module.exports = router;
