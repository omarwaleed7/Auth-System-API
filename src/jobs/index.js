const scheduleCleanupRefreshTokensJob = require("./cleanupRefreshTokensJob");

function scheduleAllJobs() {
  scheduleCleanupRefreshTokensJob();
}

module.exports = scheduleAllJobs;
