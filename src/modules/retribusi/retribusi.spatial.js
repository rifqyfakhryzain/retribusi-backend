const {
  EARTH_RADIUS_METERS,
  MARKET_PERIMETER_RADIUS_METERS,
  PASAR_CICALENGKA_POLYGON,
  PASAR_CENTER,
  BUFFER_TOLERANCE_METERS,
  GEOFENCE_DEV_MODE,
  DEV_TEST_LOCATION,
} = require("./retribusi.constant.js");

/**
 * Menghitung jarak antara dua koordinat geografis menggunakan Rumus Haversine (dalam meter)
 */
function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = EARTH_RADIUS_METERS;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Algoritma Point-in-Polygon (Ray Casting / Even-Odd Rule)
 * @param {[number, number]} point [latitude, longitude]
 * @param {Array<[number, number]>} polygon
 * @returns {boolean} true jika di dalam poligon
 */
function isPointInPolygon(point, polygon) {
  const [lat, lng] = point;
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];

    const intersect =
      yi > lng !== yj > lng && lat < ((xj - xi) * (lng - yi)) / (yj - yi) + xi;

    if (intersect) inside = !inside;
  }

  return inside;
}

/**
 * Evaluasi Validasi Geofencing
 */
function validateGeofence(latitude, longitude, namaPetugas = "Petugas") {
  const point = [latitude, longitude];

  // 1. Uji Poligon Fisik Gedung Pasar Cicalengka
  const inMarketPolygon = isPointInPolygon(point, PASAR_CICALENGKA_POLYGON);
  if (inMarketPolygon) {
    return {
      isValid: true,
      reason:
        "Koordinat berada tepat di dalam poligon fisik Gedung Pasar Cicalengka",
      distanceToCenter: calculateHaversineDistance(
        latitude,
        longitude,
        PASAR_CENTER.latitude,
        PASAR_CENTER.longitude
      ),
    };
  }

  // 2. Uji Toleransi Buffer Perimeter di Sekitar Pasar
  const distToCenter = calculateHaversineDistance(
    latitude,
    longitude,
    PASAR_CENTER.latitude,
    PASAR_CENTER.longitude
  );

  if (distToCenter <= MARKET_PERIMETER_RADIUS_METERS + BUFFER_TOLERANCE_METERS) {
    return {
      isValid: true,
      reason: `Koordinat berada dalam zona penyangga (+${BUFFER_TOLERANCE_METERS}m) Pasar Cicalengka`,
      distanceToCenter: distToCenter,
    };
  }

  // 3. Uji Mode Development / Simulasi Meja Kerja
  if (GEOFENCE_DEV_MODE) {
    const distToDev = calculateHaversineDistance(
      latitude,
      longitude,
      DEV_TEST_LOCATION.latitude,
      DEV_TEST_LOCATION.longitude
    );

    if (distToDev <= DEV_TEST_LOCATION.radiusMeters) {
      return {
        isValid: true,
        reason: `[DEV_MODE] Koordinat disahkan melalui zona simulasi pengujian meja kerja (Jarak: ${distToDev.toFixed(1)}m)`,
        distanceToCenter: distToCenter,
        isDevMode: true,
      };
    }
  }

  // Gagal: Berada di Luar Wilayah Pasar
  const officerName = namaPetugas || "Petugas";
  return {
    isValid: false,
    reason: `Peringatan Fraud: Lokasi (${officerName}) berjarak ${(distToCenter / 1000).toFixed(2)} km dari Pasar Cicalengka!`,
    distanceToCenter: distToCenter,
  };
}

module.exports = {
  calculateHaversineDistance,
  isPointInPolygon,
  validateGeofence,
};
