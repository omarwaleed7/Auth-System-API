const cleanupQueue = require("../queues/cleanupQueue");

// Schedules a daily cleanup of expired refresh tokens
async function scheduleCleanupRefreshTokensJob() {
  await cleanupQueue.add(
    "deleteExpiredTokens",
    {},
    {
      repeat: { cron: "0 0 * * *" },
      removeOnComplete: true,
      removeOnFail: false,
    }
  );
}

module.exports = scheduleCleanupRefreshTokensJob;
