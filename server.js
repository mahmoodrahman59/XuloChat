const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let waitingUser = null;

io.on("connection", (socket) => {
  socket.on("join", (user) => {
    socket.user = user;

    socket.broadcast.emit("user_online");

    if (waitingUser) {
      socket.partner = waitingUser;
      waitingUser.partner = socket;

      socket.emit("matched", waitingUser.user);
      waitingUser.emit("matched", user);

      waitingUser = null;
    } else {
      waitingUser = socket;
    }
  });

  socket.on("typing", () => {
    if (socket.partner) socket.partner.emit("typing");
  });

  socket.on("stop_typing", () => {
    if (socket.partner) socket.partner.emit("stop_typing");
  });

  socket.on("message", (msg) => {
    if (socket.partner) socket.partner.emit("message", msg);
  });

  socket.on("disconnect", () => {
    if (waitingUser === socket) waitingUser = null;
    if (socket.partner) {
      socket.partner.emit("partner_left");
      socket.partner.partner = null;
    }
  });

  socket.on("report", (reason) => {
  console.log("User reported:", reason);
  if (socket.partner) {
    socket.partner.emit("partner_left");
    socket.partner.disconnect();
  }
});

});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
