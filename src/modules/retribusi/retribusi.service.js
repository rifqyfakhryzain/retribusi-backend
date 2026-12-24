const prisma = require("../../config/prisma.js");
const { verifyKiosQr } = require("../qrcode/qrcode.service.js");
const { validateGeofence } = require("./retribusi.spatial.js");
const { DEFAULT_MAX_ACCURACY } = require("./retribusi.constant.js");
const { toTransactionDTO } = require("./retribusi.mapper.js");
const { getDateRangeOfDay } = require("../../utils/date.js");
const {
  BadRequestError,
  ConflictError,
  FraudAlertError,
} = require("../../utils/errors.js");

/**
 * Transaksi Pelunasan Retribusi Lapak
 */
const bayarRetribusi = async ({
  userId,
  namaPetugas,
  qr_token,
  latitude,
  longitude,
  accuracy,
}) => {
  const kios = await verifyKiosQr(qr_token);

  const { startOfDay, endOfDay, formattedDate } = getDateRangeOfDay();
  const existingLunasToday = await prisma.transaksi_retribusi.findFirst({
    where: {
      kios_id: kios.id,
      status: "LUNAS",
      created_at: {
        gte: startOfDay,
        lte: endOfDay,
      },
    },
    include: {
      petugas: {
        select: {
          nama: true,
        },
      },
    },
  });

  if (existingLunasToday) {
    const namaPenagih = existingLunasToday.petugas?.nama || "Petugas";
    throw new ConflictError(
      `Kios '${kios.kode_kios}' sudah berstatus LUNAS hari ini (${formattedDate}) oleh ${namaPenagih}. Penagihan ganda tidak diperbolehkan.`,
    );
  }

  if (accuracy > DEFAULT_MAX_ACCURACY) {
    throw new BadRequestError(
      `Peringatan Sinyal: Akurasi GPS ponsel terlalu rendah (±${accuracy.toFixed(
        1,
      )}m > toleransi ${DEFAULT_MAX_ACCURACY}m). Silakan dekati area terbuka untuk memperkuat sinyal satelit!`,
    );
  }

  const geoResult = validateGeofence(latitude, longitude, namaPetugas);

  if (!geoResult.isValid) {
    const rejectedTrx = await prisma.transaksi_retribusi.create({
      data: {
        kios_id: kios.id,
        user_id: userId,
        nominal: kios.tarif,
        latitude,
        longitude,
        accuracy,
        is_geofence_valid: false,
        is_basement_bypass: false,
        status: "DITOLAK",
        catatan: geoResult.reason,
      },
      include: {
        kios: true,
        petugas: {
          select: {
            id: true,
            nama: true,
            username: true,
          },
        },
      },
    });

    throw new FraudAlertError(geoResult.reason, toTransactionDTO(rejectedTrx));
  }

  const transaksi = await prisma.transaksi_retribusi.create({
    data: {
      kios_id: kios.id,
      user_id: userId,
      nominal: kios.tarif,
      latitude,
      longitude,
      accuracy,
      is_geofence_valid: true,
      is_basement_bypass: false,
      status: "LUNAS",
      catatan: geoResult.reason,
    },
    include: {
      kios: true,
      petugas: {
        select: {
          id: true,
          nama: true,
          username: true,
        },
      },
    },
  });

  return toTransactionDTO(transaksi);
};

/**
 * Mengambil Riwayat Transaksi Penagihan Petugas (Khusus Hari Ini)
 */
const getRiwayatPetugas = async (userId) => {
  const { startOfDay, endOfDay } = getDateRangeOfDay();

  const list = await prisma.transaksi_retribusi.findMany({
    where: {
      user_id: userId,
      status: "LUNAS",
      created_at: {
        gte: startOfDay,
        lte: endOfDay,
      },
    },
    orderBy: {
      created_at: "desc",
    },
    take: 100,
    include: {
      kios: true,
    },
  });

  return list.map(toTransactionDTO);
};

/**
 * Mengambil Seluruh Transaksi untuk Dasbor Monitoring Real-Time (PT. Bangun Niaga Perkasa)
 */
const getAllTransactions = async (param = {}) => {
  const limit = typeof param === "number" ? param : param?.limit;
  const tanggal = typeof param === "object" ? param?.tanggal : undefined;

  const whereClause = {};

  if (tanggal) {
    const { startOfDay, endOfDay } = getDateRangeOfDay(tanggal);
    whereClause.created_at = {
      gte: startOfDay,
      lte: endOfDay,
    };
  }

  const queryOptions = {
    where: whereClause,
    orderBy: {
      created_at: "desc",
    },
    include: {
      kios: true,
      petugas: {
        select: {
          id: true,
          nama: true,
          username: true,
        },
      },
    },
  };

  if (limit) {
    queryOptions.take = Number(limit);
  }

  const list = await prisma.transaksi_retribusi.findMany(queryOptions);
  return list.map(toTransactionDTO);
};

/**
 * Statistik Ringkasan Harian (Untuk Monitor & Dasbor)
 */
const getStatistikHariIni = async (tanggal) => {
  const { startOfDay, endOfDay, formattedDate } = getDateRangeOfDay(tanggal);

  const transaksiHariIni = await prisma.transaksi_retribusi.findMany({
    where: {
      created_at: {
        gte: startOfDay,
        lte: endOfDay,
      },
    },
    include: {
      kios: true,
    },
  });

  const totalLunas = transaksiHariIni.filter((t) => t.status === "LUNAS");
  const totalNominal = totalLunas.reduce((acc, curr) => acc + curr.nominal, 0);
  const totalFraudDitolak = transaksiHariIni.filter(
    (t) => t.status === "DITOLAK",
  ).length;

  return {
    total_transaksi_lunas: totalLunas.length,
    total_nominal_terkumpul: totalNominal,
    total_fraud_ditolak: totalFraudDitolak,
    tanggal: formattedDate,
  };
};

module.exports = {
  bayarRetribusi,
  getRiwayatPetugas,
  getAllTransactions,
  getStatistikHariIni,
};
