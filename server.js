const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);

// Socket.IO with CORS enabled for any client
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Store user locations
let users = {}; // userId → {lat, lng}

// Serve frontend (index.html) from public folder
app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  console.log('🟢 Client connected:', socket.id);

  socket.on('sendLocation', (data) => {
    // data: { userId, lat, lng }
    users[data.userId] = { lat: data.lat, lng: data.lng };
    io.emit('locationUpdate', users); // Broadcast to all clients
  });

  socket.on('disconnect', () => {
    console.log('🔴 Client disconnected:', socket.id);
    // Optional: remove disconnected user
    // for (const [id, _] of Object.entries(users)) {
    //   if (id === socket.id) delete users[id];
    // }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
