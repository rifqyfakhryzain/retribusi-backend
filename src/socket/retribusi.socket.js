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
    console.log(
      `[Socket.io] Siaran transaksi_baru dipancarkan untuk kios: ${data.kode_kios}`,
    );
  });

  eventBus.on(EVENTS.FRAUD_TERDETEKSI, (payload) => {
    io.emit("fraud_terdeteksi", {
      type: "FRAUD_REJECTED",
      message: payload.message,
      data: payload.data || null,
      timestamp: new Date(),
    });
    const kiosTag = payload.data?.kode_kios
      ? ` [Kios: ${payload.data.kode_kios}]`
      : "";
    console.warn(
      `[Socket.io] Siaran fraud_terdeteksi dipancarkan${kiosTag}: ${payload.message}`,
    );
  });
};

module.exports = {
  initRetribusiSocket,
};
