const express = require("express");
const authController = require("../controllers/authController");
const uploadImgMiddleware = require("../middlewares/uploadImgMiddleware");
const authMiddleware = require("../middlewares/authMiddleware");
const validate = require("../middlewares/validateMiddleware");
const authValidator = require("../validators/authValidator");
const registerFileValidator = require("../validators/registerFileValidator");

const router = express.Router();

router.post(
  "/register",
  uploadImgMiddleware.single("profileImg"),
  registerFileValidator,
  validate(authValidator.registerValidator),
  authController.register
);

router.get(
  "/verify-email",
  validate(authValidator.verifyEmailValidator),
  authController.verifyEmail
);

router.post(
  "/login",
  validate(authValidator.loginValidator),
  authController.login
);

router.post("/refresh-access-token", authController.refreshAccessToken);

router.post(
  "/request-password-reset",
  validate(authValidator.requestPasswordResetValidator),
  authController.requestPasswordReset
);

router.post(
  "/reset-password",
  validate(authValidator.resetPasswordValidator),
  authController.resetPassword
);

router.post("/logout", authMiddleware, authController.logout);

router.post("/logout-all", authMiddleware, authController.logoutAllDevices);

module.exports = router;
