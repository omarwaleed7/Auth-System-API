const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const prisma = require("../config/prismaClient");
const redis = require("../config/redisClient");
const emailQueue = require("../queues/emailQueue");
const {
  successResponse,
  errorResponse,
} = require("../utils/responseFormatter");

exports.register = async (req, res) => {
  const { firstName, lastName, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const emailVerificationToken = crypto.randomBytes(32).toString("hex");
  const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${emailVerificationToken}`;

  try {
    const user = await prisma.user.create({
      data: {
        first_name: firstName,
        last_name: lastName,
        email,
        password: hashedPassword,
        image_path: req.file ? req.file.path : null,
      },
    });

    await prisma.emailVerificationToken.create({
      data: {
        token: emailVerificationToken,
        user_id: user.id,
        expires_at: new Date(
          Date.now() + parseInt(process.env.EMAIL_VERIFICATION_TIME, 10) * 1000
        ),
      },
    });

    await emailQueue.add("sendVerificationEmail", {
      to: email,
      subject: "Verify your email address",
      html: `<a href="${verificationLink}">Verify Email</a>`,
    });

    return successResponse(
      res,
      "User created successfully. Please check your email to verify your account.",
      {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        image_path: user.image_path,
      },
      201
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

exports.verifyEmail = async (req, res) => {
  const { token } = req.query;

  try {
    const verificationToken = await prisma.emailVerificationToken.findUnique({
      where: { token },
    });

    if (!verificationToken || verificationToken.expires_at < new Date()) {
      return errorResponse(
        res,
        "Verification token is invalid or expired",
        403
      );
    }

    await prisma.user.update({
      where: { id: verificationToken.user_id },
      data: {
        is_email_verified: true,
      },
    });

    await prisma.emailVerificationToken.delete({
      where: { token },
    });

    return successResponse(res, "Email verified successfully", {}, 200);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return errorResponse(res, "Invalid credentials", 401);

    if (!user.password) {
      return errorResponse(
        res,
        "This account was created using Google login. Please login with Google.",
        400
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return errorResponse(res, "Invalid credentials", 401);

    if (!user.is_email_verified) {
      return errorResponse(
        res,
        "Please verify your email before logging in",
        401
      );
    }

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: parseInt(process.env.JWT_EXPIRATION_TIME, 10) }
    );

    const refreshToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: parseInt(process.env.JWT_REFRESH_EXPIRATION_TIME, 10) }
    );

    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        user_id: user.id,
        expires_at: new Date(
          Date.now() +
            parseInt(process.env.JWT_REFRESH_EXPIRATION_TIME, 10) * 1000
        ),
      },
    });

    await redis.set(
      `refreshToken:${refreshToken}`,
      user.id,
      "EX",
      parseInt(process.env.JWT_REFRESH_EXPIRATION_TIME, 10)
    );

    // Set the refresh token in a secure, HTTP-only cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: parseInt(process.env.JWT_REFRESH_EXPIRATION_TIME, 10) * 1000,
    });

    return successResponse(res, "User logged in successfully", {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      image_path: user.image_path,
      accessToken,
    });
  } catch (error) {
    errorResponse(res, error.message, 500);
  }
};

exports.refreshAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken)
      return errorResponse(res, "Refresh token not provided", 401);

    let userId = await redis.get(`refreshToken:${refreshToken}`);

    if (!userId) {
      const storedToken = await prisma.refreshToken.findUnique({
        where: { token: refreshToken },
      });

      if (!storedToken || storedToken.expires_at < new Date()) {
        return errorResponse(res, "Refresh token is invalid or expired", 403);
      }

      userId = storedToken.user_id;

      await redis.set(
        `refreshToken:${refreshToken}`,
        userId,
        "EX",
        parseInt(process.env.JWT_REFRESH_EXPIRATION_TIME, 10)
      );
    }

    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!storedToken || storedToken.expiresAt < new Date()) {
      return errorResponse(res, "Refresh token is invalid or expired", 403);
    }

    // Verify the refresh token using JWT
    jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET,
      (err, userData) => {
        if (err) return errorResponse(res, "Invalid refresh token", 403);

        const newAccessToken = jwt.sign(
          { userId: userData.userId, email: userData.email },
          process.env.JWT_SECRET,
          { expiresIn: parseInt(process.env.JWT_EXPIRATION_TIME, 10) }
        );

        return successResponse(
          res,
          "Access token refreshed successfully",
          { accessToken: newAccessToken },
          200
        );
      }
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

exports.requestPasswordReset = async (req, res) => {
  const { email } = req.body;
  const resetToken = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 3600 * 1000); // 1 hour
  const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return successResponse(
        res,
        "If the email is registered, you will receive a password reset link."
      );
    }

    await prisma.passwordResetToken.deleteMany({
      where: { user_id: user.id },
    });

    await prisma.passwordResetToken.create({
      data: {
        token: resetToken,
        user_id: user.id,
        expires_at: expiresAt,
      },
    });

    await emailQueue.add("sendPasswordResetRequestEmail", {
      to: email,
      subject: "Password Reset Request",
      html: `<h1>Password Reset</h1>
             <p>Click the link below to reset your password:</p>
             <a href="${resetLink}">Reset Password</a>`,
    });

    return successResponse(
      res,
      "If the email is registered, you will receive a password reset link."
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

exports.resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;

  try {
    const passwordResetRecord = await prisma.passwordResetToken.findUnique({
      where: { token },
    });

    if (!passwordResetRecord || passwordResetRecord.expires_at < new Date()) {
      return errorResponse(res, "Reset token is invalid or expired", 403);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: passwordResetRecord.user_id },
      data: { password: hashedPassword },
    });

    await prisma.passwordResetToken.delete({
      where: { token },
    });

    return successResponse(res, "Password has been reset successfully");
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

exports.logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return errorResponse(res, "Refresh token is required", 400);
    }

    await prisma.refreshToken.delete({
      where: { token: refreshToken },
    });

    await redis.del(`refreshToken:${refreshToken}`);

    res.clearCookie("refreshToken");

    return successResponse(res, "User logged out successfully", {}, 200);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

exports.logoutAllDevices = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return errorResponse(res, "Refresh token is required", 400);
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const userId = decoded.userId;

    await prisma.refreshToken.deleteMany({
      where: { user_id: userId },
    });

    const keys = await redis.keys("refreshToken:*");
    for (const key of keys) {
      const id = await redis.get(key);
      if (parseInt(id, 10) === userId) {
        await redis.del(key);
      }
    }

    res.clearCookie("refreshToken");

    return successResponse(
      res,
      "User logged out from all devices successfully",
      {},
      200
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
