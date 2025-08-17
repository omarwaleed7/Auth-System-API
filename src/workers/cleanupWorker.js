require("dotenv").config();
const { Worker } = require("bullmq");
const prisma = require("../config/prismaClient");
const logger = require("../utils/logger");

// Redis connection configuration
const connection = {
  host: "127.0.0.1",
  port: 6379,
};

// Create a worker to clean up expired refresh tokens
const cleanupWorker = new Worker(
  "cleanupQueue",
  async () => {
    const now = new Date();

    await prisma.refreshToken.deleteMany({
      where: {
        expires_at: { lt: now },
      },
    });
  },
  { connection }
);

// Log when the worker job fails
cleanupWorker.on("failed", (job, err) => {
  logger.error("Job failed", {
    jobId: job.id,
    name: job.name,
    error: err.message,
    stack: err.stack,
  });
});
