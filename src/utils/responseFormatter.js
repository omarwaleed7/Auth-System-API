/**
 * Sends a success response in JSON format.
 *
 * @param {import('express').Response} res
 * @param {any} message
 * @param {object} data
 * @param {number} statusCode
 * @returns {import('express').Response}
 */
function successResponse(
  res,
  message = "Success",
  data = {},
  statusCode = 200
) {
  return res.status(statusCode).json({
    message,
    data,
  });
}

/**
 * Sends an error response in JSON format.
 *
 * @param {import('express').Response} res
 * @param {string} message
 * @param {number} statusCode
 * @returns {import('express').Response}
 */
function errorResponse(res, message = "Error", statusCode = 500) {
  return res.status(statusCode).json({
    message,
  });
}

module.exports = {
  successResponse,
  errorResponse,
};
