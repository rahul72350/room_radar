const express = require('express');
const cors    = require('cors');
const http    = require('http');
const { Server } = require('socket.io');  // ← imported ONCE, at the top
require('dotenv').config();

// DB imported at top so Socket.io handler can use it
const db = require('./config/db');  // ← imported properly, NOT commented out

// Route files
const authRoutes    = require('./routes/auth.routes');
const listingRoutes = require('./routes/listing.routes');
const reviewRoutes  = require('./routes/review.routes');
const messageRoutes = require('./routes/message.routes');

const app    = express();
const server = http.createServer(app);

// ── Middlewares ──────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

// ── Health check ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: '🏠 PG Room Finder API is running!',
    timestamp: new Date().toISOString()
  });
});

// ── Routes ───────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/reviews',  reviewRoutes);
app.use('/api/messages', messageRoutes);

// ── Socket.io — Real-time chat ───────────────────────────────
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Map: userId → socketId
const onlineUsers = {};

io.on('connection', (socket) => {
  console.log('🔌 Socket connected:', socket.id);

  socket.on('register', (userId) => {
    onlineUsers[userId] = socket.id;
    console.log(`👤 User ${userId} registered on socket ${socket.id}`);
  });

  socket.on('send_message', async (data) => {
    const { sender_id, receiver_id, listing_id, body } = data;
    try {
      const [result] = await db.query(
        `INSERT INTO messages (sender_id, receiver_id, listing_id, body)
         VALUES (?, ?, ?, ?)`,
        [sender_id, receiver_id, listing_id || null, body]
      );

      const messageData = {
        id: result.insertId,
        sender_id,
        receiver_id,
        listing_id,
        body,
        sent_at: new Date()
      };

      // Forward to receiver if online
      const receiverSocketId = onlineUsers[receiver_id];
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('receive_message', messageData);
      }

      // Confirm to sender
      socket.emit('message_sent', messageData);

    } catch (err) {
      console.error('Socket message error:', err.message);
      socket.emit('message_error', { error: 'Failed to send message' });
    }
  });

  socket.on('disconnect', () => {
    for (const [userId, sid] of Object.entries(onlineUsers)) {
      if (sid === socket.id) {
        delete onlineUsers[userId];
        break;
      }
    }
    console.log('❌ Socket disconnected:', socket.id);
  });
});

// ── Start server ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});