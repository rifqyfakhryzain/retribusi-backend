const express = require("express");
const router = express.Router();

const qrcodeController = require("./qrcode.controller");
const qrcodeSchema = require("./qrcode.schema");
const validate = require("../../middlewares/validator");
const { verifyToken, authorizeRole } = require("../../middlewares/auth.middleware");

// POST /api/qrcode/generate - Khusus ADMIN (PT. Bangun Niaga Perkasa)
router.post(
  "/generate",
  verifyToken,
  authorizeRole("ADMIN"),
  validate(qrcodeSchema.generate),
  qrcodeController.generateKiosQr
);

// POST /api/qrcode/verify - Khusus PETUGAS
router.post(
  "/verify",
  verifyToken,
  authorizeRole("PETUGAS"),
  validate(qrcodeSchema.verify),
  qrcodeController.verifyKiosQr
);

// GET /api/qrcode/kios - Khusus ADMIN & KEPALA_CABANG (Read-Only)
router.get(
  "/kios",
  verifyToken,
  authorizeRole("ADMIN", "KEPALA_CABANG"),
  qrcodeController.listKios
);

// GET /api/qrcode/kios/:id - Khusus ADMIN & KEPALA_CABANG (Read-Only)
router.get(
  "/kios/:id",
  verifyToken,
  authorizeRole("ADMIN", "KEPALA_CABANG"),
  validate(qrcodeSchema.kiosIdParams, "params"),
  qrcodeController.getKiosDetail
);

// PUT /api/qrcode/kios/:id - Khusus ADMIN (Edit data/tarif kios, kode_kios dikunci)
router.put(
  "/kios/:id",
  verifyToken,
  authorizeRole("ADMIN"),
  validate({
    params: qrcodeSchema.kiosIdParams,
    body: qrcodeSchema.updateKios,
  }),
  qrcodeController.updateKios
);

// PATCH /api/qrcode/kios/:id/status - Khusus ADMIN (Soft delete / toggle status aktif kios)
router.patch(
  "/kios/:id/status",
  verifyToken,
  authorizeRole("ADMIN"),
  validate({
    params: qrcodeSchema.kiosIdParams,
    body: qrcodeSchema.updateKiosStatus,
  }),
  qrcodeController.updateKiosStatus
);

module.exports = router;
