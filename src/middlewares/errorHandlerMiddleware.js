const { errorResponse } = require("../utils/responseFormatter");

// Middleware to handle Multer errors
const handleMulterError = (err, req, res, next) => {
  if (err && err.message === "Only images are allowed") {
    return errorResponse(
      res,
      "Invalid file type. Only JPEG, JPG, PNG, and GIF are allowed",
      422
    );
  }

  next(err);
};

module.exports = { handleMulterError };
