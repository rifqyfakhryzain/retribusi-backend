require("dotenv").config();

const NODE_ENV = process.env.NODE_ENV || "development";
const PORT = parseInt(process.env.PORT, 10) || 3000;
const DATABASE_URL = process.env.DATABASE_URL;
const JWT_SECRET = process.env.JWT_SECRET || (NODE_ENV === "production" ? undefined : "dev_jwt_secret_key_123");
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";
const QR_SECRET_KEY = process.env.QR_SECRET_KEY || (NODE_ENV === "production" ? undefined : "dev_qr_secret_key_123");
const MAX_GPS_ACCURACY_METERS = Number(process.env.MAX_GPS_ACCURACY_METERS) || 500;
const GEOFENCE_DEV_MODE = process.env.GEOFENCE_DEV_MODE === "true";

// Validasi fail-fast pada lingkungan produksi
if (NODE_ENV === "production") {
  const missingKeys = [];
  if (!DATABASE_URL) missingKeys.push("DATABASE_URL");
  if (!JWT_SECRET) missingKeys.push("JWT_SECRET");
  if (!QR_SECRET_KEY) missingKeys.push("QR_SECRET_KEY");

  if (missingKeys.length > 0) {
    throw new Error(`[FATAL] Variabel lingkungan wajib belum disetel: ${missingKeys.join(", ")}`);
  }
}

module.exports = {
  NODE_ENV,
  PORT,
  DATABASE_URL,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  QR_SECRET_KEY,
  MAX_GPS_ACCURACY_METERS,
  GEOFENCE_DEV_MODE,
  isDev: NODE_ENV === "development",
  isProd: NODE_ENV === "production",
};
