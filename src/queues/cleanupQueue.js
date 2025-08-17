const { Queue } = require("bullmq");

// Redis connection configuration
const connection = {
  host: "127.0.0.1",
  port: 6379,
};

const cleanupQueue = new Queue("cleanupQueue", { connection });

module.exports = cleanupQueue;
