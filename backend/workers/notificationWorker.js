const { Queue, Worker } = require("bullmq");
const redis = require("../config/redis");
const { SNSClient, PublishCommand } = require("@aws-sdk/client-sns");

const sns = new SNSClient({
  region: process.env.AWS_REGION || "us-east-1",
});

const notificationQueue = new Queue("push-notifications", { connection: redis });

const notificationWorker = new Worker("push-notifications", async (job) => {
  const { recipientId, title, message } = job.data;
  console.log(`Sending Push Notification to user ${recipientId}: [${title}] ${message}`);

  // Using AWS SNS for Push Notifications (FCM simulation via ARN)
  // In production, each user would have a unique device/target ARN.
  const targetId = `arn:aws:sns:us-east-1:123456789012:endpoint/GCM/TikTokApp/${recipientId}`;

  const params = {
    Message: JSON.stringify({
      default: JSON.stringify({
        notification: {
          title: title,
          body: message,
          sound: "default",
        },
        data: {
          click_action: "FLUTTER_NOTIFICATION_CLICK"
        }
      })
    }),
    MessageStructure: "json",
    TargetArn: targetId,
  };

  try {
    const data = await sns.send(new PublishCommand(params));
    console.log("SNS Notification Sent Successfully:", data.MessageId);
    return { messageId: data.MessageId };
  } catch (error) {
    console.error("Notification Worker Error:", error);
    // Suppress error if ARN is mock, or throw to retry
    throw error;
  }
}, { connection: redis });

module.exports = { notificationQueue };
