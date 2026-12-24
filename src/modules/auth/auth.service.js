const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../../config/prisma.js");
const env = require("../../config/env.js");
const { UnauthorizedError, ForbiddenError } = require("../../utils/errors.js");

const prosesLogin = async (username, password) => {
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) {
    throw new UnauthorizedError("Username atau password salah");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new UnauthorizedError("Username atau password salah");
  }

  if (!user.is_active) {
    throw new ForbiddenError(
      "Akun Anda sedang nonaktif. Silakan hubungi Admin PT. Bangun Niaga Perkasa.",
    );
  }

  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      nama: user.nama,
      role: user.role,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN },
  );

  return {
    token,
    user: {
      id: user.id,
      nama: user.nama,
      username: user.username,
      role: user.role,
      is_active: user.is_active,
    },
  };
};

module.exports = { prosesLogin };
