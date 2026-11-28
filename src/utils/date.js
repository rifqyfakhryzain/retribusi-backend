/**
 * Utilitas untuk mengelola dan memformat rentang waktu tanggal
 */

/**
 * Menghasilkan rentang waktu awal (00:00:00.000) dan akhir (23:59:59.999) suatu tanggal.
 * @param {string} [tanggalString] - Format YYYY-MM-DD (opsional, default hari ini)
 * @returns {{ startOfDay: Date, endOfDay: Date, formattedDate: string }}
 */
const getDateRangeOfDay = (tanggalString) => {
  let startOfDay;
  let endOfDay;

  if (tanggalString) {
    const [year, month, day] = tanggalString.split("-").map(Number);
    startOfDay = new Date(year, month - 1, day, 0, 0, 0, 0);
    endOfDay = new Date(year, month - 1, day, 23, 59, 59, 999);
  } else {
    startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
  }

  const yyyy = startOfDay.getFullYear();
  const mm = String(startOfDay.getMonth() + 1).padStart(2, "0");
  const dd = String(startOfDay.getDate()).padStart(2, "0");

  return {
    startOfDay,
    endOfDay,
    formattedDate: `${yyyy}-${mm}-${dd}`,
  };
};

module.exports = {
  getDateRangeOfDay,
};
