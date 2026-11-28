/**
 * Mapper DTO untuk standarisasi objek transaksi retribusi
 */
const toTransactionDTO = (item) => {
  const kios = item.kios || {};

  const dto = {
    id: item.id,
    kode_kios: kios.kode_kios || item.kode_kios,
    nama_pemilik: kios.nama_pemilik || item.nama_pemilik,
    jenis_dagangan: kios.jenis_dagangan || item.jenis_dagangan,
    lantai: kios.lantai || item.lantai,
    nominal: item.nominal,
    latitude: item.latitude,
    longitude: item.longitude,
    accuracy: item.accuracy,
    is_geofence_valid: item.is_geofence_valid,
    is_basement_bypass: item.is_basement_bypass,
    status: item.status,
    catatan: item.catatan,
    created_at: item.created_at,
  };

  if (item.petugas !== undefined) {
    dto.petugas =
      typeof item.petugas === "object" && item.petugas !== null
        ? item.petugas.nama
        : item.petugas || "Petugas";
  }

  return dto;
};

module.exports = {
  toTransactionDTO,
};
