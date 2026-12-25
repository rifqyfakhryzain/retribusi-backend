const crypto = require("crypto");
const QRCode = require("qrcode");
const prisma = require("../../config/prisma.js");
const env = require("../../config/env.js");
const { QR_CONSTANTS } = require("./qrcode.constant.js");
const {
  BadRequestError,
  NotFoundError,
  ConflictError,
} = require("../../utils/errors.js");

const getSecretKey = () => {
  const secret = env.QR_SECRET_KEY;
  if (!secret) {
    throw new Error(
      "QR_SECRET_KEY belum dikonfigurasi di file environment (.env)",
    );
  }
  return secret;
};

/**
 * Format string identitas payload stiker lapak kios
 */
const formatPayload = (kode_kios, lantai, tarif_retribusi) => {
  return `kode_kios:${kode_kios}|lantai:${lantai}|tarif:${tarif_retribusi}`;
};

/**
 * Buat Tanda Tangan Digital Kriptografi HMAC-SHA256
 */
const generateSignature = (payload) => {
  const secretKey = getSecretKey();
  return crypto.createHmac("sha256", secretKey).update(payload).digest("hex");
};

/**
 * Bungkus payload & signature menjadi token Base64
 */
const createQrToken = (payload, signature) => {
  const tokenObj = {
    data: payload,
    sig: signature,
  };
  return Buffer.from(JSON.stringify(tokenObj), "utf-8").toString("base64");
};

/**
 * Render token Base64 menjadi Data URL Gambar QR Code (PNG)
 */
const renderQrImage = async (qrToken) => {
  return await QRCode.toDataURL(qrToken, QR_CONSTANTS.QR_RENDER_OPTIONS);
};

/**
 * Helper pemformat objek kios dengan penanda is_basement
 */
const formatKiosResponse = (kios, qrImageUrl = null) => {
  const formatted = {
    ...kios,
    is_basement: kios.lantai === "BASEMENT",
  };
  if (qrImageUrl !== null) {
    formatted.qr_image_url = qrImageUrl;
  }
  return formatted;
};

/**
 * Parser payload teks dari token QR
 */
const parseQrDataPayload = (dataString) => {
  const parts = {};
  dataString.split("|").forEach((item) => {
    const separatorIdx = item.indexOf(":");
    if (separatorIdx !== -1) {
      const key = item.slice(0, separatorIdx);
      const val = item.slice(separatorIdx + 1);
      parts[key] = val;
    }
  });
  return parts;
};

/**
 * Penerbitan QR Code Baru (Khusus Admin PT. Bangun Niaga Perkasa)
 */
const generateKiosQr = async ({
  kode_kios,
  nama_pemilik,
  jenis_dagangan,
  lantai,
  tarif_retribusi = QR_CONSTANTS.DEFAULT_TARIF,
}) => {
  const normalizedKode = kode_kios.trim().toUpperCase();

  const existingKios = await prisma.kios.findUnique({
    where: { kode_kios: normalizedKode },
  });

  if (existingKios) {
    throw new ConflictError(
      `Kode kios '${normalizedKode}' sudah terdaftar dalam sistem`,
    );
  }

  const payload = formatPayload(normalizedKode, lantai, tarif_retribusi);
  const signature = generateSignature(payload);
  const qrToken = createQrToken(payload, signature);
  const qrImageUrl = await renderQrImage(qrToken);

  const newKios = await prisma.kios.create({
    data: {
      kode_kios: normalizedKode,
      nama_pemilik,
      jenis_dagangan,
      lantai,
      tarif_retribusi: Number(tarif_retribusi),
      qr_token: qrToken,
    },
  });

  return formatKiosResponse(newKios, qrImageUrl);
};

/**
 * Verifikasi Keaslian QR Code
 */
const verifyKiosQr = async (qrToken) => {
  let decoded;
  try {
    const jsonStr = Buffer.from(qrToken, "base64").toString("utf-8");
    decoded = JSON.parse(jsonStr);
  } catch {
    throw new BadRequestError(
      "Peringatan Fraud: Format token QR Code rusak atau tidak valid!",
    );
  }

  if (
    !decoded ||
    typeof decoded.data !== "string" ||
    typeof decoded.sig !== "string"
  ) {
    throw new BadRequestError(
      "Peringatan Fraud: Struktur payload QR Code tidak sah!",
    );
  }

  const expectedSig = generateSignature(decoded.data);
  const receivedSigBuffer = Buffer.from(decoded.sig, "hex");
  const expectedSigBuffer = Buffer.from(expectedSig, "hex");

  if (
    receivedSigBuffer.length !== expectedSigBuffer.length ||
    !crypto.timingSafeEqual(receivedSigBuffer, expectedSigBuffer)
  ) {
    throw new BadRequestError(
      "Peringatan Fraud: QR Code Palsu / Terindikasi Manipulasi!",
    );
  }

  const parts = parseQrDataPayload(decoded.data);

  if (!parts.kode_kios) {
    throw new BadRequestError(
      "Peringatan Fraud: Identitas kode kios tidak ditemukan dalam token QR!",
    );
  }

  const kios = await prisma.kios.findUnique({
    where: { kode_kios: parts.kode_kios },
  });

  if (!kios) {
    throw new NotFoundError(
      `Kios dengan kode '${parts.kode_kios}' tidak ditemukan di database resmi pasar`,
    );
  }

  if (!kios.is_active) {
    throw new BadRequestError(
      `Kios '${kios.kode_kios}' sedang berstatus nonaktif dan tidak dapat dilakukan penagihan.`,
    );
  }

  if (kios.qr_token && kios.qr_token !== qrToken) {
    throw new BadRequestError(
      "Peringatan Fraud: QR Code ini sudah tidak berlaku atau telah diperbarui oleh Admin!",
    );
  }

  return {
    id: kios.id,
    kode_kios: kios.kode_kios,
    nama_pemilik: kios.nama_pemilik,
    jenis_dagangan: kios.jenis_dagangan,
    lantai: kios.lantai,
    tarif: kios.tarif_retribusi,
    is_active: kios.is_active,
    is_basement: kios.lantai === "BASEMENT",
  };
};

/**
 * Mengambil seluruh data kios beserta render gambar QR-nya
 */
const listAllKios = async () => {
  const kiosList = await prisma.kios.findMany({
    orderBy: { kode_kios: "asc" },
  });

  return await Promise.all(
    kiosList.map(async (k) => {
      let qrImageUrl = null;
      if (k.qr_token) {
        qrImageUrl = await renderQrImage(k.qr_token);
      }
      return formatKiosResponse(k, qrImageUrl);
    }),
  );
};

/**
 * Mengambil data satu kios berdasarkan ID
 */
const getKiosById = async (id) => {
  const kios = await prisma.kios.findUnique({
    where: { id: Number(id) },
  });

  if (!kios) {
    throw new NotFoundError("Kios tidak ditemukan");
  }

  const qrImageUrl = kios.qr_token ? await renderQrImage(kios.qr_token) : null;
  return formatKiosResponse(kios, qrImageUrl);
};

/**
 * Memperbarui data kios (kode_kios dikunci).
 * Jika lantai atau tarif_retribusi berubah, token QR otomatis diterbitkan ulang.
 */
const updateKios = async (
  id,
  { nama_pemilik, jenis_dagangan, lantai, tarif_retribusi },
) => {
  const existingKios = await prisma.kios.findUnique({
    where: { id: Number(id) },
  });

  if (!existingKios) {
    throw new NotFoundError("Kios tidak ditemukan");
  }

  const nextLantai = lantai !== undefined ? lantai : existingKios.lantai;
  const nextTarif =
    tarif_retribusi !== undefined
      ? Number(tarif_retribusi)
      : existingKios.tarif_retribusi;

  const needsQrRegen =
    nextLantai !== existingKios.lantai ||
    nextTarif !== existingKios.tarif_retribusi;

  const updateData = {};
  if (nama_pemilik !== undefined) updateData.nama_pemilik = nama_pemilik;
  if (jenis_dagangan !== undefined) updateData.jenis_dagangan = jenis_dagangan;
  if (lantai !== undefined) updateData.lantai = nextLantai;
  if (tarif_retribusi !== undefined) updateData.tarif_retribusi = nextTarif;

  if (needsQrRegen) {
    const payload = formatPayload(
      existingKios.kode_kios,
      nextLantai,
      nextTarif,
    );
    const signature = generateSignature(payload);
    updateData.qr_token = createQrToken(payload, signature);
  }

  const updatedKios = await prisma.kios.update({
    where: { id: existingKios.id },
    data: updateData,
  });

  const qrImageUrl = updatedKios.qr_token
    ? await renderQrImage(updatedKios.qr_token)
    : null;

  return {
    ...formatKiosResponse(updatedKios, qrImageUrl),
    qr_regenerated: needsQrRegen,
  };
};

/**
 * Mengaktifkan atau menonaktifkan kios (soft delete) tanpa menghapus riwayat transaksi
 */
const updateKiosStatus = async (id, isActive) => {
  const existingKios = await prisma.kios.findUnique({
    where: { id: Number(id) },
  });

  if (!existingKios) {
    throw new NotFoundError("Kios tidak ditemukan");
  }

  const updatedKios = await prisma.kios.update({
    where: { id: existingKios.id },
    data: { is_active: isActive },
  });

  return formatKiosResponse(updatedKios);
};

module.exports = {
  formatPayload,
  generateSignature,
  createQrToken,
  renderQrImage,
  formatKiosResponse,
  parseQrDataPayload,
  generateKiosQr,
  verifyKiosQr,
  listAllKios,
  getKiosById,
  updateKios,
  updateKiosStatus,
};
