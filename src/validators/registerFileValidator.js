const { errorResponse } = require("../utils/responseFormatter");

const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

const registerFileValidator = (req, res, next) => {
  const file = req.file;

  if (!file) {
    return next();
  }

  if (!allowedTypes.includes(file.mimetype)) {
    return errorResponse(res, "Profile image must be JPEG or PNG", 422);
  }

  if (file.size > MAX_FILE_SIZE) {
    return errorResponse(res, "Profile image must be less than 2MB", 422);
  }

  next();
};

module.exports = registerFileValidator;
