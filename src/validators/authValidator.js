const { body, query } = require("express-validator");

exports.registerValidator = [
  body("first_name")
    .trim()
    .notEmpty()
    .withMessage("First Name is required.")
    .isString()
    .withMessage("First name must be a string.")
    .isLength({ min: 2 })
    .withMessage("First Name must be at least 2 characters long."),

  body("last_name")
    .trim()
    .notEmpty()
    .withMessage("Last Name is required.")
    .isString()
    .withMessage("Last name must be a string.")
    .isLength({ min: 2 })
    .withMessage("Last Name must be at least 2 characters long."),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Invalid email format.")
    .custom(async (email) => {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) throw new Error("Email already registered.");
      return true;
    }),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long."),
];

exports.verifyEmailValidator = [
  query("token").notEmpty().withMessage("Verification token is required."),
];

exports.loginValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Invalid email format."),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long."),
];

exports.requestPasswordResetValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Invalid email format."),
];

exports.resetPasswordValidator = [
  body("token").notEmpty().withMessage("Reset password token is required."),
  body("new_password")
    .trim()
    .notEmpty()
    .withMessage("New password is required.")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters long."),
];
