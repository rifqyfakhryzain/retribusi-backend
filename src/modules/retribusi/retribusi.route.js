const express = require("express");
const router = express.Router();
const retribusiController = require("./retribusi.controller.js");
const {
  bayarRetribusiSchema,
  getAllTransactionsQuerySchema,
  getStatistikQuerySchema,
} = require("./retribusi.schema.js");
const validate = require("../../middlewares/validator.js");
const noCache = require("../../middlewares/cache.middleware.js");
const {
  verifyToken,
  authorizeRole,
} = require("../../middlewares/auth.middleware.js");

// POST /api/retribusi/bayar - Khusus PETUGAS melakukan pelunasan retribusi
router.post(
  "/bayar",
  verifyToken,
  authorizeRole("PETUGAS"),
  validate(bayarRetribusiSchema),
  retribusiController.bayarRetribusi,
);

// GET /api/retribusi/riwayat - Riwayat penagihan khusus PETUGAS sesi hari ini
router.get(
  "/riwayat",
  verifyToken,
  authorizeRole("PETUGAS"),
  retribusiController.getRiwayatPetugas,
);

// GET /api/retribusi/semua - Seluruh transaksi untuk Dasbor Monitoring Real-Time
router.get(
  "/semua",
  verifyToken,
  authorizeRole("ADMIN", "KEPALA_CABANG"),
  noCache,
  validate(getAllTransactionsQuerySchema, "query"),
  retribusiController.getAllTransactions,
);

// GET /api/retribusi/statistik - Statistik akumulasi harian
router.get(
  "/statistik",
  verifyToken,
  authorizeRole("ADMIN", "KEPALA_CABANG"),
  noCache,
  validate(getStatistikQuerySchema, "query"),
  retribusiController.getStatistikHariIni,
);

module.exports = router;
