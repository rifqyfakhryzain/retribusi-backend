const express = require("express");
const cors = require("cors");
const { notFoundHandler, errorHandler } = require("./middlewares/error.middleware.js");

const app = express();

app.use(cors());
app.use(express.json());

// Pendaftaran Router Modul
const authRoute = require("./modules/auth/auth.route.js");
const qrcodeRoute = require("./modules/qrcode/qrcode.route.js");
const retribusiRoute = require("./modules/retribusi/retribusi.route.js");
const usersRoute = require("./modules/users/users.route.js");

app.use("/api/auth", authRoute);
app.use("/api/qrcode", qrcodeRoute);
app.use("/api/retribusi", retribusiRoute);
app.use("/api/users", usersRoute);

app.get("/", (req, res) => {
  res.json({ status: "success", message: "API retribusi Pasar Aktif" });
});

// Middleware 404 & Global Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
