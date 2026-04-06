const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const prisma = require('./config/prisma');
const { apiLimiter, authLimiter } = require('./middleware/rateLimiter');
const http = require('http');
const { Server } = require('socket.io');
const redis = require('./config/redis');
const authRoutes = require('./routes/auth');
const videoRoutes = require('./routes/videos');
const socialRoutes = require('./routes/social');
const profileRoutes = require('./routes/profile');
const searchRoutes = require('./routes/search');
const liveRoutes = require('./routes/live');
const filterRoutes = require('./routes/filters');
const walletRoutes = require('./routes/wallet');
const analyticsRoutes = require('./routes/analytics');
const notificationsRoutes = require('./routes/notifications');
const chatRoutes = require('./routes/chat');
const musicRoutes = require('./routes/music');

dotenv.config();

const app = express();
app.use(helmet()); // Security headers
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:19006',
    credentials: true
  }
});

// prisma config moved to central file

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:19006', // Expo default
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Global API Limiter
app.use('/api', apiLimiter);

// Main App Routes
app.use('/auth', authLimiter, authRoutes);
app.use('/videos', videoRoutes);
app.use('/social', socialRoutes);
app.use('/profile', profileRoutes);
app.use('/search', searchRoutes);
app.use('/live', liveRoutes);
app.use('/filters', filterRoutes);
app.use('/wallet', walletRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/notifications', notificationsRoutes);
app.use('/chat', chatRoutes);
app.use('/music', musicRoutes);

// Enterprise Health Checks (Liveness/Readiness probe)
app.get('/health', async (req, res) => {
  try {
    // 1. Check DB Connection
    await prisma.$queryRaw`SELECT 1`;
    // 2. Check Redis Connection
    await redis.ping();

    res.status(200).json({ 
      status: 'OK', 
      services: {
        database: 'connected',
        redis: 'connected',
        socketio: io ? 'ready' : 'uninitialized'
      },
      timestamp: new Date() 
    });
  } catch (error) {
    console.error('Health Check Failed:', error);
    res.status(503).json({ 
      status: 'ERROR', 
      error: 'One or more underlying services are down',
      timestamp: new Date()
    });
  }
});

// Socket.io Real-time Logic
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  socket.on('send-message', (data) => {
    const { roomId, message } = data;
    io.to(roomId).emit('new-message', message);
  });

  // --- Real-time Call Signaling ---
  socket.on('initiate-call', (data) => {
    const { receiverId, callType, offer } = data;
    // Notify the receiver that someone is calling
    io.to(receiverId).emit('incoming-call', { 
      callerId: socket.userId, 
      callType, 
      offer 
    });
  });

  socket.on('call-accepted', (data) => {
    const { callerId, answer } = data;
    io.to(callerId).emit('call-accepted', { receiverId: socket.userId, answer });
  });

  socket.on('call-rejected', (data) => {
    const { callerId } = data;
    io.to(callerId).emit('call-rejected', { receiverId: socket.userId });
  });

  socket.on('ice-candidate', (data) => {
    const { targetId, candidate } = data;
    io.to(targetId).emit('ice-candidate', { senderId: socket.userId, candidate });
  });

  // --- Live Stream Interaction ---
  socket.on('join-live', (streamId) => {
    socket.join(`live_${streamId}`);
    console.log(`User joined live room: live_${streamId}`);
  });

  socket.on('live-comment', (data) => {
    const { streamId, comment } = data;
    io.to(`live_${streamId}`).emit('new-live-comment', comment);
  });

  socket.on('live-gift', (data) => {
    const { streamId, gift } = data;
    // gift: { type: "ROSE", amount: 1, senderName: "UserA" }
    io.to(`live_${streamId}`).emit('new-live-gift', gift);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Attach io to req for use in routes
app.set('socketio', io);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`TikTok Clone Backend (Production Ready) running on port ${PORT}`);
});

module.exports = { app, server, prisma, io };
