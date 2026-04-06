const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { generateTokens } = require('../utils/tokens');

const router = express.Router();


const JWT_SECRET = process.env.JWT_SECRET || 'tiktok-clone-super-secret-key';

// Signup API
router.post('/signup', async (req, res) => {
  const { email, password, username, displayName } = req.body;

  try {
    // Check if user exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { profile: { username } }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'User or Username already exists' });
    }

    // Hash Password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create User and Profile in a transaction
    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          authMetadata: {
            create: {}
          },
          profile: {
            create: {
              username,
              displayName: displayName || username
            }
          }
        },
        include: {
          profile: true
        }
      });
      return user;
    });

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(newUser.id);
    
    // Store Refresh Token in DB
    await prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: newUser.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      }
    });

    // Send Refresh Token in HTTP-only cookie
    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(201).json({ 
      message: 'User created successfully',
      accessToken,
      user: {
        id: newUser.id,
        email: newUser.email,
        username: newUser.profile.username
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Signin API
router.post('/signin', async (req, res) => {
  const { email, password, deviceId, deviceName, ipAddress } = req.body;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true, authMetadata: true }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update Auth Metadata
    await prisma.authMetadata.update({
      where: { userId: user.id },
      data: { lastLogin: new Date() }
    });

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user.id);

    // Save Refresh Token
    await prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: user.id,
        deviceId,
        deviceName,
        ipAddress: ipAddress || req.ip,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.profile?.username
      }
    });
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Refresh Token API
router.post('/refresh', async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  
  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token not found' });
  }

  try {
    const savedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true }
    });

    if (!savedToken || savedToken.revokedAt || savedToken.expiresAt < new Date()) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(savedToken.userId);

    // Revoke old token and save new one
    await prisma.refreshToken.update({
      where: { id: savedToken.id },
      data: { revokedAt: new Date() }
    });

    await prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: savedToken.userId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({ accessToken });
  } catch (error) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

// Sign Out
router.post('/logout', async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  
  if (refreshToken) {
    await prisma.refreshToken.update({
      where: { token: refreshToken },
      data: { revokedAt: new Date() }
    }).catch(() => {});
  }

  res.clearCookie('refreshToken');
  res.status(200).json({ message: 'Signed out successfully' });
});

// Sign Out of All Devices
router.post('/logout-all', async (req, res) => {
  const { userId } = req.body;
  
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  await prisma.refreshToken.updateMany({
    where: { userId },
    data: { revokedAt: new Date() }
  });

  res.clearCookie('refreshToken');
  res.status(200).json({ message: 'Signed out of all devices' });
});

module.exports = router;
