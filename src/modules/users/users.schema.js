const { z } = require("zod");
const { USERS_CONSTANTS } = require("./users.constant.js");

const userIdParams = z.object({
  id: z.coerce
    .number({ message: "ID pengguna harus berupa angka" })
    .int("ID pengguna harus berupa bilangan bulat")
    .positive("ID pengguna harus berupa angka positif"),
});

const listUsersQuery = z.object({
  role: z
    .enum(USERS_CONSTANTS.ROLE_OPTIONS, {
      error: `Role harus salah satu dari: ${USERS_CONSTANTS.ROLE_OPTIONS.join(", ")}`,
    })
    .optional(),
  is_active: z
    .enum(["true", "false"], {
      error: "Filter is_active harus bernilai true atau false",
    })
    .transform((val) => val === "true")
    .optional(),
  search: z.string().trim().optional(),
});

const createUser = z.object({
  nama: z.string().trim().min(1, "Nama lengkap tidak boleh kosong"),
  username: z
    .string()
    .trim()
    .min(
      USERS_CONSTANTS.MIN_USERNAME_LENGTH,
      `Username minimal ${USERS_CONSTANTS.MIN_USERNAME_LENGTH} karakter`,
    )
    .regex(
      USERS_CONSTANTS.USERNAME_REGEX,
      "Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung",
    ),
  password: z
    .string()
    .min(
      USERS_CONSTANTS.MIN_PASSWORD_LENGTH,
      `Password minimal ${USERS_CONSTANTS.MIN_PASSWORD_LENGTH} karakter`,
    ),
  role: z.enum(USERS_CONSTANTS.ROLE_OPTIONS, {
    error: `Role harus salah satu dari: ${USERS_CONSTANTS.ROLE_OPTIONS.join(", ")}`,
  }),
});

const updateUser = z
  .object({
    nama: z
      .string()
      .trim()
      .min(1, "Nama lengkap tidak boleh kosong")
      .optional(),
    username: z
      .string()
      .trim()
      .min(
        USERS_CONSTANTS.MIN_USERNAME_LENGTH,
        `Username minimal ${USERS_CONSTANTS.MIN_USERNAME_LENGTH} karakter`,
      )
      .regex(
        USERS_CONSTANTS.USERNAME_REGEX,
        "Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung",
      )
      .optional(),
    role: z
      .enum(USERS_CONSTANTS.ROLE_OPTIONS, {
        error: `Role harus salah satu dari: ${USERS_CONSTANTS.ROLE_OPTIONS.join(", ")}`,
      })
      .optional(),
  })
  .refine((data) => Object.values(data).some((val) => val !== undefined), {
    message: "Minimal satu field pengguna harus diisi untuk diperbarui",
  });

const updateUserStatus = z.object({
  is_active: z.boolean({
    message: "Status is_active wajib berupa boolean (true atau false)",
  }),
});

const resetPassword = z.object({
  new_password: z
    .string()
    .min(
      USERS_CONSTANTS.MIN_PASSWORD_LENGTH,
      `Password baru minimal ${USERS_CONSTANTS.MIN_PASSWORD_LENGTH} karakter`,
    ),
});

module.exports = {
  userIdParams,
  listUsersQuery,
  createUser,
  updateUser,
  updateUserStatus,
  resetPassword,
};
