const express = require("express");
const userController = require("../controllers/userController");
const validate = require("../middlewares/validateMiddleware");
const uploadImgMiddleware = require("../middlewares/uploadImgMiddleware");
const authMiddleware = require("../middlewares/authMiddleware");
const userValidator = require("../validators/userValidator");
const registerFileValidator = require("../validators/registerFileValidator");

const router = express.Router();

router.get("/profile", authMiddleware, userController.getProfile);

router.patch(
  "/profile",
  authMiddleware,
  uploadImgMiddleware.single("profileImg"),
  registerFileValidator,
  validate(userValidator.updateProfileValidator),
  userController.updateProfile
);

router.patch(
  "/change-password",
  authMiddleware,
  validate(userValidator.changePasswordValidator),
  userController.changePassword
);

router.post(
  "/delete-account",
  authMiddleware,
  validate(userValidator.deleteAccountValidator),
  userController.deleteAccount
);

module.exports = router;
