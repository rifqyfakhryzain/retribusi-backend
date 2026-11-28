const { z } = require("zod");
const { AUTH_CONSTANTS } = require("./auth.constant.js");

const login = z.object({
  username: z.string().min(1, "Username tidak boleh kosong"),
  password: z.string().min(
    AUTH_CONSTANTS.MIN_PASSWORD_LENGTH,
    `Password harus memiliki minimal ${AUTH_CONSTANTS.MIN_PASSWORD_LENGTH} karakter!`
  ),
});

module.exports = { login };
