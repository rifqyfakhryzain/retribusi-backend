const { sendError } = require("../utils/response.js");
const env = require("../config/env.js");

/**
 * Middleware untuk menangani rute yang tidak terdaftar (404 Not Found)
 */
const notFoundHandler = (req, res, next) => {
  return sendError(
    res,
    `Rute ${req.method} ${req.originalUrl} tidak ditemukan di server ini`,
    404
  );
};

/**
 * Middleware penanganan error terpusat (Global Error Handler)
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Terjadi kesalahan internal pada server";

  // Penanganan Zod validation error jika lolos ke next(err)
  if (err.name === "ZodError" || err.issues) {
    statusCode = 400;
    const issue = err.issues?.[0] || err.errors?.[0];
    message = issue ? issue.message : err.message;
  }

  // Sembunyikan pesan detail server error 500 non-operasional di production
  if (statusCode === 500 && !err.isOperational && env.isProd) {
    message = "Terjadi kesalahan internal pada server";
  }

  if (statusCode === 500 && env.NODE_ENV !== "test") {
    console.error(`[Unhandled Error] ${req.method} ${req.originalUrl}:`, err);
  }

  return sendError(res, message, statusCode);
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
