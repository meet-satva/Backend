const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'mock-key',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'mock-secret'
  }
});

const generatePresignedUrl = async (fileName, fileType) => {
  const bucketName = process.env.AWS_BUCKET_NAME || 'tiktok-clone-uploads';
  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: `videos/${Date.now()}-${fileName}`,
    ContentType: fileType
  });

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
  return { uploadUrl, key: command.input.Key };
};

module.exports = { generatePresignedUrl };
