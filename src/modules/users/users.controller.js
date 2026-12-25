const usersService = require("./users.service.js");
const { sendSuccess } = require("../../utils/response.js");

/**
 * Controller untuk mengambil daftar seluruh akun pengguna
 * Akses: Khusus Role ADMIN
 */
const listUsers = async (req, res, next) => {
  try {
    const result = await usersService.listUsers(req.query);
    return sendSuccess(res, "Daftar pengguna berhasil diambil", result);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller untuk menambahkan akun pengguna baru
 * Akses: Khusus Role ADMIN
 */
const createUser = async (req, res, next) => {
  try {
    const result = await usersService.createUser(req.body);
    return sendSuccess(res, "Akun pengguna berhasil dibuat", result, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller untuk memperbarui profil atau peran akun pengguna
 * Akses: Khusus Role ADMIN
 */
const updateUser = async (req, res, next) => {
  try {
    const result = await usersService.updateUser(
      req.params.id,
      req.body,
      req.user.id,
    );
    return sendSuccess(res, "Data pengguna berhasil diperbarui", result);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller untuk mengaktifkan atau menonaktifkan akun pengguna (soft delete)
 * Akses: Khusus Role ADMIN
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const result = await usersService.updateUserStatus(
      req.params.id,
      req.body.is_active,
      req.user.id,
    );
    const message = result.is_active
      ? "Akun pengguna berhasil diaktifkan kembali"
      : "Akun pengguna berhasil dinonaktifkan";
    return sendSuccess(res, message, result);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller untuk mereset password akun pengguna
 * Akses: Khusus Role ADMIN
 */
const resetUserPassword = async (req, res, next) => {
  try {
    const result = await usersService.resetUserPassword(
      req.params.id,
      req.body.new_password,
    );
    return sendSuccess(res, "Password pengguna berhasil direset", result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listUsers,
  createUser,
  updateUser,
  updateUserStatus,
  resetUserPassword,
};
