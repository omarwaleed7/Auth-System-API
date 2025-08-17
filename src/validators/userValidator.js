const { body } = require("express-validator");

exports.updateProfileValidator = [
  body("first_name")
    .trim()
    .optional()
    .isString()
    .withMessage("First name must be a string.")
    .isLength({ min: 2 })
    .withMessage("First Name must be at least 2 characters long."),

  body("last_name")
    .trim()
    .optional()
    .isString()
    .withMessage("Last name must be a string.")
    .isLength({ min: 2 })
    .withMessage("Last Name must be at least 2 characters long."),
];

exports.changePasswordValidator = [
  body("current_password")
    .trim()
    .notEmpty()
    .withMessage("Current password is required."),

  body("new_password")
    .trim()
    .notEmpty()
    .withMessage("New password is required.")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters long."),
];

exports.deleteAccountValidator = [
  body("password").trim().notEmpty().withMessage("Password is required."),
];
