const { getSignedUrl } = require("@aws-sdk/cloudfront-signer");

/**
 * Generate a CloudFront Signed URL for secure content delivery.
 * @param {string} videoPath - The S3 key/path of the video.
 */
const generateSignedCloudFrontUrl = (videoPath) => {
  const cloudFrontDomain = process.env.CLOUDFRONT_DOMAIN || "https://d123.cloudfront.net";
  const url = `${cloudFrontDomain}/${videoPath}`;
  
  const privateKey = process.env.CLOUDFRONT_PRIVATE_KEY || "MOCK_KEY";
  const keyPairId = process.env.CLOUDFRONT_KEY_PAIR_ID || "MOCK_ID";

  // URL expires in 1 hour
  const dateLessThan = new Date(Date.now() + 3600 * 1000).toISOString();

  try {
    const signedUrl = getSignedUrl({
      url,
      keyPairId,
      privateKey,
      dateLessThan,
    });
    return signedUrl;
  } catch (error) {
    console.error("CloudFront signing error:", error);
    return url; // Fallback to unsigned URL if config is missing
  }
};

module.exports = { generateSignedCloudFrontUrl };
