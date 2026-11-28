const http = require("http");
const { Server } = require("socket.io");
const env = require("./config/env.js");
const app = require("./app.js");
const { initRetribusiSocket } = require("./socket/retribusi.socket.js");

const PORT = env.PORT;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

app.set("io", io);

initRetribusiSocket(io);

io.on("connection", (socket) => {
  console.log(`[Socket.io] Client terhubung secara real-time: ${socket.id}`);

  socket.on("disconnect", (reason) => {
    console.log(`[Socket.io] Client terputus: ${socket.id} (${reason})`);
  });
});

server.listen(PORT, () => {
  console.log(`Server HTTP & Socket.io aktif di http://localhost:${PORT}`);
});
