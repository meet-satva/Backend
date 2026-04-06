const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get Wallet Balance
router.get('/balance', authMiddleware, async (req, res) => {
  const userId = req.user.userId;

  try {
    let wallet = await prisma.wallet.findUnique({
      where: { userId }
    });

    if (!wallet) {
      wallet = await prisma.wallet.create({
        data: { userId, balance: 0 }
      });
    }

    res.status(200).json({ balance: wallet.balance });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch wallet balance' });
  }
});

// Top Up Wallet (Simulated Purchase)
router.post('/topup', authMiddleware, async (req, res) => {
  const userId = req.user.userId;
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid amount' });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Upsert Wallet and increment balance
      const wallet = await tx.wallet.upsert({
        where: { userId },
        update: { balance: { increment: amount } },
        create: { userId, balance: amount }
      });

      // 2. Record Transaction
      const transaction = await tx.coinTransaction.create({
        data: {
          receiverId: userId,
          amount,
          type: 'PURCHASE'
        }
      });

      return { wallet, transaction };
    });

    res.status(200).json({ 
      message: 'Topup successful', 
      balance: result.wallet.balance 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to topup wallet' });
  }
});

// Send a Gift (Atomic Transaction)
router.post('/gift', authMiddleware, async (req, res) => {
  const senderId = req.user.userId;
  const { recipientId, streamId, type, amount } = req.body;

  // Validate amount (e.g., ROSE = 5 coins)
  const costPerGift = type === 'ROSE' ? 5 : type === 'DIAMOND' ? 50 : 1;
  const totalCost = costPerGift * amount;

  if (senderId === recipientId) {
    return res.status(400).json({ error: 'Cannot gift yourself' });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Get Sender Wallet
      const senderWallet = await tx.wallet.findUnique({
        where: { userId: senderId }
      });

      if (!senderWallet || senderWallet.balance < totalCost) {
        throw new Error('Insufficient balance');
      }

      // 2. Deduct from Sender
      await tx.wallet.update({
        where: { userId: senderId },
        data: { balance: { decrement: totalCost } }
      });

      // 3. Add to Recipient (Upsert)
      await tx.wallet.upsert({
        where: { userId: recipientId },
        update: { balance: { increment: totalCost } },
        create: { userId: recipientId, balance: totalCost }
      });

      // 4. Create Gift Record
      const gift = await tx.gift.create({
        data: {
          senderId,
          recipientId,
          streamId,
          type,
          amount
        }
      });

      // 5. Create CoinTransaction Record
      await tx.coinTransaction.create({
        data: {
          senderId,
          receiverId: recipientId,
          amount: totalCost,
          type: 'GIFT',
          giftId: gift.id
        }
      });

      return { newBalance: senderWallet.balance - totalCost };
    });

    res.status(200).json({ 
      message: 'Gift sent successfully', 
      balance: result.newBalance 
    });
  } catch (error) {
    if (error.message === 'Insufficient balance') {
      return res.status(400).json({ error: error.message });
    }
    console.error('Gift error:', error);
    res.status(500).json({ error: 'Failed to send gift' });
  }
});

module.exports = router;
