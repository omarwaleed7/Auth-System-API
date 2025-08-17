const bcrypt = require("bcrypt");
const prisma = require("../config/prismaClient");
const redis = require("../config/redisClient");
const {
  successResponse,
  errorResponse,
} = require("../utils/responseFormatter");

exports.getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        first_name: true,
        last_name: true,
        email: true,
        image_path: true,
      },
    });

    return successResponse(res, "Profile fetched successfully", user);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

exports.updateProfile = async (req, res) => {
  const { firstName, lastName } = req.body;

  try {
    const updatedUser = await prisma.user.update({
      where: { id: req.user.userId },
      data: {
        firstName,
        lastName,
        image_path: req.file ? req.file.path : undefined,
      },
      select: {
        id: true,
        first_name: true,
        last_name: true,
        email: true,
        image_path: true,
      },
    });

    return successResponse(res, "Profile updated successfully", updatedUser);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  try {
    const userId = req.user.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return errorResponse(res, "Current password is incorrect", 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    successResponse(res, "Password changed successfully", null);
  } catch (error) {
    errorResponse(res, error.message, 500);
  }
};

exports.deleteAccount = async (req, res) => {
  const { password } = req.body;

  try {
    const userId = req.user.userId;

    const user = await prisma.user.findUnique({ where: { id: userId } });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return errorResponse(res, "Password is incorrect", 400);
    }

    const keys = await redis.keys("refreshToken:*");
    for (const key of keys) {
      const id = await redis.get(key);
      if (parseInt(id, 10) === userId) {
        await redis.del(key);
      }
    }

    await prisma.user.delete({ where: { id: userId } });

    res.clearCookie("refreshToken");

    return successResponse(res, "Account deleted successfully", null);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
