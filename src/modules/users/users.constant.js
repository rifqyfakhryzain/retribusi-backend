const { AUTH_CONSTANTS } = require("../auth/auth.constant.js");

const USERS_CONSTANTS = {
  ROLE_OPTIONS: ["ADMIN", "PETUGAS", "KEPALA_CABANG"],
  BCRYPT_SALT_ROUNDS: 10,
  MIN_PASSWORD_LENGTH: AUTH_CONSTANTS.MIN_PASSWORD_LENGTH,
  MIN_USERNAME_LENGTH: 3,
  USERNAME_REGEX: /^[a-zA-Z0-9._-]+$/,
  USER_PUBLIC_SELECT: {
    id: true,
    nama: true,
    username: true,
    role: true,
    is_active: true,
    created_at: true,
    updated_at: true,
  },
};

module.exports = {
  USERS_CONSTANTS,
};
