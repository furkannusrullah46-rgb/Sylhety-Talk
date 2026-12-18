const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: false } });
const PORT = process.env.PORT || 10000;

app.use(express.static("public"));
app.get("/health", (_req, res) => res.json({ ok: true, app: "Sylhety Talk" }));

const waiting = new Map();
const partners = new Map();
const reports = [];
const recentJoins = new Map();

function leaveRoom(socket, notify = true) {
  const partnerId = partners.get(socket.id);
  if (partnerId) {
    partners.delete(socket.id);
    partners.delete(partnerId);
    const partner = io.sockets.sockets.get(partnerId);
    if (partner && notify) partner.emit("partner-left");
  }
  for (const [key, item] of waiting.entries()) {
    if (item.id === socket.id) waiting.delete(key);
  }
}

function findMatch(socket, preference) {
  const candidates = [...waiting.entries()].filter(([id, item]) =>
    id !== socket.id &&
    (preference === "worldwide" || item.preference === "bangladesh")
  );
  if (!candidates.length) {
    waiting.set(socket.id, { id: socket.id, preference });
    socket.emit("waiting");
    return;
  }
  const [candidateId] = candidates[0];
  waiting.delete(candidateId);
  const candidate = io.sockets.sockets.get(candidateId);
  if (!candidate) return findMatch(socket, preference);
  partners.set(socket.id, candidateId);
  partners.set(candidateId, socket.id);
  const room = [socket.id, candidateId].sort().join("-");
  socket.join(room);
  candidate.join(room);
  socket.data.room = room;
  candidate.data.room = room;
  socket.emit("matched");
  candidate.emit("matched");
}

io.on("connection", (socket) => {
  socket.on("find-partner", (preference) => {
    const now = Date.now();
    const last = recentJoins.get(socket.id) || 0;
    if (now - last < 1500) return;
    recentJoins.set(socket.id, now);
    leaveRoom(socket);
    findMatch(socket, preference === "bangladesh" ? "bangladesh" : "worldwide");
  });

  socket.on("message", (raw) => {
    const partnerId = partners.get(socket.id);
    const partner = partnerId && io.sockets.sockets.get(partnerId);
    const message = typeof raw === "string" ? raw.trim().slice(0, 1000) : "";
    if (!partner || !message) return;
    partner.emit("message", { text: message, from: "stranger" });
  });

  socket.on("skip", () => {
    leaveRoom(socket);
    socket.emit("partner-left");
  });

  socket.on("report", (reason) => {
    const partnerId = partners.get(socket.id);
    reports.push({ reporter: socket.id, reported: partnerId || null,
      reason: String(reason || "unspecified").slice(0, 120), at: Date.now() });
    // Starter implementation: reports are held in memory only.
    leaveRoom(socket);
    socket.emit("partner-left");
  });

  socket.on("disconnect", () => {
    leaveRoom(socket);
    recentJoins.delete(socket.id);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Sylhety Talk running on port ${PORT}`);
});
