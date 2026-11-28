const authService = require("./auth.service.js");
const { sendSuccess } = require("../../utils/response.js");

const loginPetugas = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const result = await authService.prosesLogin(username, password);
    return sendSuccess(res, "Login berhasil", result);
  } catch (error) {
    next(error);
  }
};

const getProfile = async (req, res) => {
  return sendSuccess(res, "Profil pengguna berhasil diambil", {
    user: req.user,
  });
};

module.exports = { loginPetugas, getProfile };
