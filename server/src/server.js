require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { createServer } = require('http');
const { Server } = require('socket.io');
const { spawn } = require('child_process');
const connectDB = require('./config/db');
const attackRoutes = require('./routes/attacks');
const userRoutes = require('./routes/users');
const systemRoutes = require('./routes/system');
const advancedAttackRoutes = require('./routes/advancedAttacks');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

// Store Socket.IO instance in app for route access
app.set('io', io);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/cybernet', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Middleware
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));
app.use(express.json());

// Track active rooms and their sockets
const activeRooms = new Map();

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  socket.on('join', (userId) => {
    if (!userId) {
      console.error('Join event received without userId');
      return;
    }

    console.log(`User ${userId} joined room`);
    
    // Leave any previous rooms
    if (socket.rooms.size > 1) {
      Array.from(socket.rooms)
        .filter(room => room !== socket.id)
        .forEach(room => socket.leave(room));
    }

    // Join new room
    socket.join(userId);
    
    // Track room membership
    if (!activeRooms.has(userId)) {
      activeRooms.set(userId, new Set());
    }
    activeRooms.get(userId).add(socket.id);

    // Notify client of successful join
    socket.emit('roomJoined', { userId });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    
    // Remove socket from all active rooms
    for (const [roomId, sockets] of activeRooms.entries()) {
      if (sockets.has(socket.id)) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          activeRooms.delete(roomId);
        }
      }
    }
  });

  // Handle errors
  socket.on('error', (error) => {
    console.error('Socket error:', error);
    socket.emit('error', { message: 'Internal server error' });
  });
});

// Routes
app.use('/api/users', userRoutes);
app.use('/api/attacks', attackRoutes);
app.use('/api/advanced-attacks', advancedAttackRoutes);
app.use('/api/system', systemRoutes);

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 