require("dotenv").config();
const { Worker } = require("bullmq");
const logger = require("../utils/logger");
const { sendEmail } = require("../utils/emailService");

// Redis connection configuration
const connection = {
  host: "127.0.0.1",
  port: 6379,
};

// Create a worker to process email sending jobs
const emailWorker = new Worker(
  "emailQueue",
  async (job) => {
    await sendEmail(job.data);
  },
  {
    connection,
    settings: {
      backoffStrategies: {
        exponential: (attemptsMade) => Math.pow(2, attemptsMade) * 5000,
      },
    },
  }
);

// Log when the worker job fails
emailWorker.on("failed", (job, err) => {
  logger.error("Job failed", {
    jobId: job.id,
    name: job.name,
    error: err.message,
    stack: err.stack,
  });
});
