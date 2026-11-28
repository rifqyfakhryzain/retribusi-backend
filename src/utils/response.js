/**
 * Helper respon sukses standar API
 * @param {import("express").Response} res
 * @param {string} message
 * @param {any} [data=null]
 * @param {number} [statusCode=200]
 */
const sendSuccess = (res, message, data = null, statusCode = 200) => {
  const payload = {
    status: "success",
    message,
  };

  if (data !== null && data !== undefined) {
    payload.data = data;
  }

  return res.status(statusCode).json(payload);
};

/**
 * Helper respon gagal/error standar API
 * @param {import("express").Response} res
 * @param {string} message
 * @param {number} [statusCode=400]
 * @param {any} [errors=null]
 */
const sendError = (res, message, statusCode = 400, errors = null) => {
  const payload = {
    status: "error",
    message,
  };

  if (errors !== null && errors !== undefined) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
};

module.exports = {
  sendSuccess,
  sendError,
};
