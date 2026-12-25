const qrcodeService = require("./qrcode.service.js");
const { sendSuccess } = require("../../utils/response.js");

/**
 * Controller untuk menerbitkan QR Code lapak pedagang baru
 * Akses: Khusus Role ADMIN (PT. Bangun Niaga Perkasa)
 */
const generateKiosQr = async (req, res, next) => {
  try {
    const result = await qrcodeService.generateKiosQr(req.body);
    return sendSuccess(res, "QR Code kios berhasil diterbitkan", result, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller untuk memverifikasi keaslian QR Code saat dipindai kamera petugas
 * Akses: Khusus PETUGAS
 */
const verifyKiosQr = async (req, res, next) => {
  try {
    const { qr_token } = req.body;
    const result = await qrcodeService.verifyKiosQr(qr_token);
    return sendSuccess(res, "QR Code valid dan terverifikasi", result);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller untuk mengambil seluruh daftar kios beserta gambar QR Code-nya
 * Akses: ADMIN & KEPALA_CABANG (Read-Only)
 */
const listKios = async (req, res, next) => {
  try {
    const result = await qrcodeService.listAllKios();
    return sendSuccess(res, "Daftar kios berhasil diambil", result);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller untuk mengambil detail kios berdasarkan ID
 * Akses: ADMIN & KEPALA_CABANG (Read-Only)
 */
const getKiosDetail = async (req, res, next) => {
  try {
    const result = await qrcodeService.getKiosById(req.params.id);
    return sendSuccess(res, "Data kios berhasil diambil", result);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller untuk memperbarui data kios (kode_kios dikunci)
 * Akses: Khusus Role ADMIN
 */
const updateKios = async (req, res, next) => {
  try {
    const result = await qrcodeService.updateKios(req.params.id, req.body);
    const message = result.qr_regenerated
      ? "Data kios berhasil diperbarui dan QR Code telah diterbitkan ulang"
      : "Data kios berhasil diperbarui";
    return sendSuccess(res, message, result);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller untuk mengaktifkan atau menonaktifkan status kios (soft delete)
 * Akses: Khusus Role ADMIN
 */
const updateKiosStatus = async (req, res, next) => {
  try {
    const result = await qrcodeService.updateKiosStatus(
      req.params.id,
      req.body.is_active,
    );
    const message = result.is_active
      ? "Kios berhasil diaktifkan kembali"
      : "Kios berhasil dinonaktifkan";
    return sendSuccess(res, message, result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateKiosQr,
  verifyKiosQr,
  listKios,
  getKiosDetail,
  updateKios,
  updateKiosStatus,
};
