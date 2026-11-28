const { z } = require("zod");
const { QR_CONSTANTS } = require("./qrcode.constant.js");

const generate = z.object({
  kode_kios: z.string().min(1, "Kode kios tidak boleh kosong"),
  nama_pemilik: z.string().min(1, "Nama pemilik tidak boleh kosong"),
  jenis_dagangan: z.string().min(1, "Jenis dagangan tidak boleh kosong"),
  lantai: z.enum(QR_CONSTANTS.LANTAI_OPTIONS, {
    errorMap: () => ({
      message: `Lantai harus salah satu dari: ${QR_CONSTANTS.LANTAI_OPTIONS.join(", ")}`,
    }),
  }),
  tarif_retribusi: z.coerce
    .number()
    .positive("Tarif retribusi harus berupa angka positif")
    .optional()
    .default(QR_CONSTANTS.DEFAULT_TARIF),
});

const verify = z.object({
  qr_token: z.string().min(1, "Token QR tidak boleh kosong"),
});

module.exports = {
  generate,
  verify,
};
