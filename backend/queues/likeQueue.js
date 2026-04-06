const { Queue, Worker } = require('bullmq');
const { PrismaClient } = require('@prisma/client');
const redis = require('../config/redis');

const prisma = new PrismaClient();

// Like Batch Queue
const likeQueue = new Queue('like-batch', { connection: redis });

// Worker to process the batch updates every 5 minutes (or via job)
const likeWorker = new Worker('like-batch', async (job) => {
  const { videoId, increment } = job.data;
  
  try {
    // Perform atomic update in PostgreSQL
    await prisma.video.update({
      where: { id: videoId },
      data: {
        // Assuming we add a likesCount field to Video
        // If not, we still need to record individual Like records for history
        likes: increment > 0 
          ? { connectOrCreate: { where: { userId_videoId: { userId: job.data.userId, videoId } }, create: { userId: job.data.userId } } }
          : { delete: { userId_videoId: { userId: job.data.userId, videoId } } }
      }
    });
    console.log(`Synced like for video ${videoId} in database`);
  } catch (error) {
    console.error(`Batch like sync failed for video ${videoId}:`, error);
  }
}, { connection: redis });

module.exports = { likeQueue, likeWorker };
