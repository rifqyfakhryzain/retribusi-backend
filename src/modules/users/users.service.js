const bcrypt = require("bcrypt");
const prisma = require("../../config/prisma.js");
const { USERS_CONSTANTS } = require("./users.constant.js");
const {
  BadRequestError,
  NotFoundError,
  ConflictError,
} = require("../../utils/errors.js");

/**
 * Mengambil seluruh daftar akun pengguna tanpa menyertakan password
 */
const listUsers = async ({ role, is_active, search } = {}) => {
  const whereClause = {};

  if (role !== undefined) {
    whereClause.role = role;
  }

  if (is_active !== undefined) {
    whereClause.is_active = is_active;
  }

  if (search) {
    whereClause.OR = [
      { nama: { contains: search, mode: "insensitive" } },
      { username: { contains: search, mode: "insensitive" } },
    ];
  }

  return await prisma.user.findMany({
    where: whereClause,
    select: USERS_CONSTANTS.USER_PUBLIC_SELECT,
    orderBy: [{ role: "asc" }, { nama: "asc" }],
  });
};

/**
 * Menambahkan akun pengguna baru (ADMIN, PETUGAS, atau KEPALA_CABANG)
 */
const createUser = async ({ nama, username, password, role }) => {
  const existingUser = await prisma.user.findFirst({
    where: {
      username: {
        equals: username,
        mode: "insensitive",
      },
    },
    select: { id: true },
  });

  if (existingUser) {
    throw new ConflictError(
      `Username '${username}' sudah digunakan oleh akun lain`,
    );
  }

  const passwordHash = await bcrypt.hash(
    password,
    USERS_CONSTANTS.BCRYPT_SALT_ROUNDS,
  );

  return await prisma.user.create({
    data: {
      nama,
      username,
      password: passwordHash,
      role,
      is_active: true,
    },
    select: USERS_CONSTANTS.USER_PUBLIC_SELECT,
  });
};

/**
 * Memperbarui data profil atau peran akun pengguna
 */
const updateUser = async (id, { nama, username, role }, actorId) => {
  const targetId = Number(id);
  const existingUser = await prisma.user.findUnique({
    where: { id: targetId },
    select: USERS_CONSTANTS.USER_PUBLIC_SELECT,
  });

  if (!existingUser) {
    throw new NotFoundError("Akun pengguna tidak ditemukan");
  }

  if (targetId === actorId && role !== undefined && role !== "ADMIN") {
    throw new BadRequestError(
      "Anda tidak dapat mengubah peran akun Anda sendiri dari ADMIN",
    );
  }

  if (username !== undefined) {
    const duplicateUser = await prisma.user.findFirst({
      where: {
        username: {
          equals: username,
          mode: "insensitive",
        },
        NOT: {
          id: targetId,
        },
      },
      select: { id: true },
    });

    if (duplicateUser) {
      throw new ConflictError(
        `Username '${username}' sudah digunakan oleh akun lain`,
      );
    }
  }

  const updateData = {};
  if (nama !== undefined) updateData.nama = nama;
  if (username !== undefined) updateData.username = username;
  if (role !== undefined) updateData.role = role;

  return await prisma.user.update({
    where: { id: targetId },
    data: updateData,
    select: USERS_CONSTANTS.USER_PUBLIC_SELECT,
  });
};

/**
 * Mengaktifkan atau menonaktifkan akun pengguna (soft delete)
 */
const updateUserStatus = async (id, isActive, actorId) => {
  const targetId = Number(id);
  const existingUser = await prisma.user.findUnique({
    where: { id: targetId },
    select: USERS_CONSTANTS.USER_PUBLIC_SELECT,
  });

  if (!existingUser) {
    throw new NotFoundError("Akun pengguna tidak ditemukan");
  }

  if (targetId === actorId && !isActive) {
    throw new BadRequestError(
      "Anda tidak dapat menonaktifkan akun Anda sendiri",
    );
  }

  return await prisma.user.update({
    where: { id: targetId },
    data: { is_active: isActive },
    select: USERS_CONSTANTS.USER_PUBLIC_SELECT,
  });
};

/**
 * Mereset password akun pengguna oleh Admin
 */
const resetUserPassword = async (id, newPassword) => {
  const targetId = Number(id);
  const existingUser = await prisma.user.findUnique({
    where: { id: targetId },
    select: { id: true },
  });

  if (!existingUser) {
    throw new NotFoundError("Akun pengguna tidak ditemukan");
  }

  const passwordHash = await bcrypt.hash(
    newPassword,
    USERS_CONSTANTS.BCRYPT_SALT_ROUNDS,
  );

  return await prisma.user.update({
    where: { id: targetId },
    data: { password: passwordHash },
    select: USERS_CONSTANTS.USER_PUBLIC_SELECT,
  });
};

module.exports = {
  listUsers,
  createUser,
  updateUser,
  updateUserStatus,
  resetUserPassword,
};
