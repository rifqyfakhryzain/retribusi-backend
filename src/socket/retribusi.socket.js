const { eventBus, EVENTS } = require("../utils/eventBus.js");

/**
 * Inisialisasi listener Socket.io yang mendengarkan event dari eventBus
 * @param {import("socket.io").Server} io
 */
const initRetribusiSocket = (io) => {
  eventBus.on(EVENTS.TRANSAKSI_LUNAS, (data) => {
    io.emit("transaksi_baru", {
      type: "TRANSAKSI_LUNAS",
      data,
      timestamp: new Date(),
    });
    console.log(`[Socket.io] Siaran transaksi_baru dipancarkan untuk kios: ${data.kode_kios}`);
  });

  eventBus.on(EVENTS.FRAUD_TERDETEKSI, (data) => {
    io.emit("fraud_terdeteksi", {
      type: "FRAUD_REJECTED",
      message: data.message,
      timestamp: new Date(),
    });
    console.warn(`[Socket.io] Siaran fraud_terdeteksi dipancarkan: ${data.message}`);
  });
};

module.exports = {
  initRetribusiSocket,
};
