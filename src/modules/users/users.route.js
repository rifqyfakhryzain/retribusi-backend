const express = require("express");
const router = express.Router();

const usersController = require("./users.controller.js");
const usersSchema = require("./users.schema.js");
const validate = require("../../middlewares/validator.js");
const noCache = require("../../middlewares/cache.middleware.js");
const {
  verifyToken,
  authorizeRole,
} = require("../../middlewares/auth.middleware.js");

// GET /api/users - Khusus ADMIN (Daftar seluruh akun pengguna)
router.get(
  "/",
  verifyToken,
  authorizeRole("ADMIN"),
  noCache,
  validate(usersSchema.listUsersQuery, "query"),
  usersController.listUsers,
);

// POST /api/users - Khusus ADMIN (Tambah akun pengguna baru)
router.post(
  "/",
  verifyToken,
  authorizeRole("ADMIN"),
  validate(usersSchema.createUser),
  usersController.createUser,
);

// PUT /api/users/:id - Khusus ADMIN (Edit nama, username, dan role pengguna)
router.put(
  "/:id",
  verifyToken,
  authorizeRole("ADMIN"),
  validate({
    params: usersSchema.userIdParams,
    body: usersSchema.updateUser,
  }),
  usersController.updateUser,
);

// PATCH /api/users/:id/status - Khusus ADMIN (Soft delete / toggle status aktif akun)
router.patch(
  "/:id/status",
  verifyToken,
  authorizeRole("ADMIN"),
  validate({
    params: usersSchema.userIdParams,
    body: usersSchema.updateUserStatus,
  }),
  usersController.updateUserStatus,
);

// PATCH /api/users/:id/reset-password - Khusus ADMIN (Reset password akun pengguna)
router.patch(
  "/:id/reset-password",
  verifyToken,
  authorizeRole("ADMIN"),
  validate({
    params: usersSchema.userIdParams,
    body: usersSchema.resetPassword,
  }),
  usersController.resetUserPassword,
);

module.exports = router;
