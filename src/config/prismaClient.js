const { PrismaClient } = require("../generated/prisma");

let prisma;

// Use a global variable to prevent multiple instances in development
if (process.env.NODE_ENV === "production") {
  prisma = new PrismaClient();
} else {
  if (!global.prisma) {
    global.prisma = new PrismaClient();
  }
  prisma = global.prisma;
}

module.exports = prisma;
