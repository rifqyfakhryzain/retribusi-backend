const QR_CONSTANTS = {
  DEFAULT_TARIF: 5000,
  LANTAI_OPTIONS: ["BASEMENT", "LANTAI_1", "LANTAI_2"],
  QR_RENDER_OPTIONS: {
    errorCorrectionLevel: "M",
    margin: 2,
    scale: 8,
    color: {
      dark: "#000000",
      light: "#ffffff",
    },
  },
};

module.exports = {
  QR_CONSTANTS,
};
