const { Queue, Worker } = require("bullmq");
const redis = require("../config/redis");
const { MediaConvertClient, CreateJobCommand } = require("@aws-sdk/client-mediaconvert");

// AWS MediaConvert Client Initialization
const mediaConvert = new MediaConvertClient({
  region: process.env.AWS_REGION || "us-east-1",
  endpoint: process.env.MEDIACONVERT_ENDPOINT // Required for MediaConvert
});

const videoQueue = new Queue("video-transcoding", { connection: redis });

const videoWorker = new Worker("video-transcoding", async (job) => {
  const { videoId, s3InputPath } = job.data;
  console.log(`Starting HLS Transcoding for video ${videoId}...`);

  const params = {
    Role: process.env.MEDIACONVERT_ROLE_ARN,
    Settings: {
      OutputGroups: [
        {
          Name: "CMAF_HLS",
          OutputGroupSettings: {
            Type: "CMAF_GROUP_SETTINGS",
            CmafGroupSettings: {
              Destination: `s3://${process.env.AWS_BUCKET_NAME}/hls/${videoId}/`,
              SegmentControl: "SINGLE_FILE",
            },
          },
          Outputs: [
            {
              NameModifier: "_hls",
              VideoDescription: {
                CodecSettings: {
                  Codec: "H_264",
                  H264Settings: {
                    RateControlMode: "QVBR",
                    SceneChangeDetect: "TRANSITION_DETECTION",
                    MaxBitrate: 5000000,
                  },
                },
              },
            },
          ],
        },
      ],
      Inputs: [
        {
          FileInput: `s3://${process.env.AWS_BUCKET_NAME}/${s3InputPath}`,
        },
      ],
    },
  };

  try {
    const data = await mediaConvert.send(new CreateJobCommand(params));
    console.log("MediaConvert Job Created:", data.Job.Id);
    return { jobId: data.Job.Id };
  } catch (error) {
    console.error("Transcoding Worker Error:", error);
    throw error;
  }
}, { connection: redis });

module.exports = { videoQueue };
