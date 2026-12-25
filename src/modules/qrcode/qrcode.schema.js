const { z } = require("zod");
const { QR_CONSTANTS } = require("./qrcode.constant.js");

const kiosIdParams = z.object({
  id: z.coerce
    .number({ message: "ID kios harus berupa angka" })
    .int("ID kios harus berupa bilangan bulat")
    .positive("ID kios harus berupa angka positif"),
});

const generate = z.object({
  kode_kios: z.string().trim().min(1, "Kode kios tidak boleh kosong"),
  nama_pemilik: z.string().trim().min(1, "Nama pemilik tidak boleh kosong"),
  jenis_dagangan: z.string().trim().min(1, "Jenis dagangan tidak boleh kosong"),
  lantai: z.enum(QR_CONSTANTS.LANTAI_OPTIONS, {
    error: `Lantai harus salah satu dari: ${QR_CONSTANTS.LANTAI_OPTIONS.join(", ")}`,
  }),
  tarif_retribusi: z.coerce
    .number({ message: "Tarif retribusi harus berupa angka" })
    .positive("Tarif retribusi harus berupa angka positif")
    .optional()
    .default(QR_CONSTANTS.DEFAULT_TARIF),
});

const updateKios = z
  .object({
    nama_pemilik: z
      .string()
      .trim()
      .min(1, "Nama pemilik tidak boleh kosong")
      .optional(),
    jenis_dagangan: z
      .string()
      .trim()
      .min(1, "Jenis dagangan tidak boleh kosong")
      .optional(),
    lantai: z
      .enum(QR_CONSTANTS.LANTAI_OPTIONS, {
        error: `Lantai harus salah satu dari: ${QR_CONSTANTS.LANTAI_OPTIONS.join(", ")}`,
      })
      .optional(),
    tarif_retribusi: z.coerce
      .number({ message: "Tarif retribusi harus berupa angka" })
      .positive("Tarif retribusi harus berupa angka positif")
      .optional(),
  })
  .refine((data) => Object.values(data).some((val) => val !== undefined), {
    message: "Minimal satu field kios harus diisi untuk diperbarui",
  });

const updateKiosStatus = z.object({
  is_active: z.boolean({
    message: "Status is_active wajib berupa boolean (true atau false)",
  }),
});

const verify = z.object({
  qr_token: z.string().min(1, "Token QR tidak boleh kosong"),
});

module.exports = {
  kiosIdParams,
  generate,
  updateKios,
  updateKiosStatus,
  verify,
};
