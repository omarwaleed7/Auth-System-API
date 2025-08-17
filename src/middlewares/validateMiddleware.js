const { validationResult } = require("express-validator");
const { errorResponse } = require("../utils/responseFormatter");

/* Middleware factory to run an array of express-validator validations
and return a 422 error if any validation fails. */
module.exports = (validations) => {
  return async (req, res, next) => {
    for (let validation of validations) {
      const result = await validation.run(req);
      if (result.errors.length) break;
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, { errors: errors.array() }, 422);
    }

    next();
  };
};
