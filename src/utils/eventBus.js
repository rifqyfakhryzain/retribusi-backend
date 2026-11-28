const EventEmitter = require("events");

class AppEventBus extends EventEmitter {}

const eventBus = new AppEventBus();

const EVENTS = {
  TRANSAKSI_LUNAS: "transaksi:lunas",
  FRAUD_TERDETEKSI: "fraud:terdeteksi",
};

module.exports = {
  eventBus,
  EVENTS,
};
