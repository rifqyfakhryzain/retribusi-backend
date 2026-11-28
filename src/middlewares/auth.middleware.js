const jwt = require("jsonwebtoken");
const env = require("../config/env.js");
const { sendError } = require("../utils/response.js");

/**
 * Middleware untuk memverifikasi token JWT dari header Authorization
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"] || req.headers["Authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return sendError(res, "Akses ditolak: Token otentikasi tidak ditemukan", 401);
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return sendError(res, "Akses ditolak: Token tidak valid atau telah kedaluwarsa", 401);
    }
    next(error);
  }
};

/**
 * Middleware untuk membatasi akses berdasarkan peran (Role-Based Access Control)
 * @param  {...string} allowedRoles - Contoh: "ADMIN", "PETUGAS"
 */
const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        "Akses dilarang: Anda tidak memiliki hak akses untuk resource ini",
        403
      );
    }
    next();
  };
};

module.exports = {
  verifyToken,
  authorizeRole,
};
