const retribusiService = require("./retribusi.service.js");
const { sendSuccess } = require("../../utils/response.js");
const { eventBus, EVENTS } = require("../../utils/eventBus.js");
const { FraudAlertError } = require("../../utils/errors.js");

/**
 * Controller: Pembayaran Retribusi (Petugas Lapangan)
 */
const bayarRetribusi = async (req, res, next) => {
  try {
    const { qr_token, latitude, longitude, accuracy } = req.body;
    const userId = req.user.id;
    const namaPetugas = req.user.nama || req.user.username || "Petugas";

    const result = await retribusiService.bayarRetribusi({
      userId,
      namaPetugas,
      qr_token,
      latitude,
      longitude,
      accuracy,
    });

    eventBus.emit(EVENTS.TRANSAKSI_LUNAS, result);

    return sendSuccess(
      res,
      `Pembayaran retribusi kios ${result.kode_kios} berhasil diverifikasi dan disetorkan!`,
      result,
      201,
    );
  } catch (error) {
    if (error instanceof FraudAlertError || error.isFraud) {
      eventBus.emit(EVENTS.FRAUD_TERDETEKSI, {
        message: error.message,
        data: error.details || {
          petugas: req.user?.nama || req.user?.username || "Petugas",
          latitude: req.body?.latitude,
          longitude: req.body?.longitude,
          accuracy: req.body?.accuracy,
        },
      });
    }
    next(error);
  }
};

/**
 * Controller: Riwayat Transaksi Sesi Petugas
 */
const getRiwayatPetugas = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const riwayat = await retribusiService.getRiwayatPetugas(userId);
    return sendSuccess(res, "Riwayat transaksi berhasil diambil", riwayat);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller: Seluruh Log Transaksi untuk Dasbor Monitoring PT. Bangun Niaga Perkasa
 * Mendukung query params: ?tanggal=YYYY-MM-DD & limit=100
 */
const getAllTransactions = async (req, res, next) => {
  try {
    const { tanggal, limit } = req.query;
    const list = await retribusiService.getAllTransactions({ tanggal, limit });
    return sendSuccess(res, "Seluruh log transaksi berhasil diambil", list);
  } catch (error) {
    next(error);
  }
};

/**
 * Controller: Ringkasan Statistik Transaksi
 * Mendukung query params: ?tanggal=YYYY-MM-DD (default: hari ini)
 */
const getStatistikHariIni = async (req, res, next) => {
  try {
    const { tanggal } = req.query;
    const statistik = await retribusiService.getStatistikHariIni(tanggal);
    return sendSuccess(res, "Statistik harian berhasil diambil", statistik);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bayarRetribusi,
  getRiwayatPetugas,
  getAllTransactions,
  getStatistikHariIni,
};
