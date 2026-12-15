require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');

const CLIENT_URL = process.env.CLIENT_URL || '*'; 

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST']
  }
});

app.use(cors({
  origin: CLIENT_URL,
  credentials: true
}));
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Đã kết nối thành công tới MongoDB Atlas!'))
  .catch((err) => console.error('❌ Lỗi kết nối MongoDB:', err));

const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const userRoutes = require('./routes/userRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/users', userRoutes);
app.get('/', (req, res) => {
  res.send('Server Study Together đang hoạt động!');
});

// --- LOGIC REAL-TIME SOCKET.IO ---
const roomUsers = {};

io.on('connection', (socket) => {
  socket.on('join-room', ({ roomCode, username }) => {
    socket.join(roomCode);

    if (!roomUsers[roomCode]) {
      roomUsers[roomCode] = [];
    }

    roomUsers[roomCode] = roomUsers[roomCode].filter(u => u.socketId !== socket.id);
    roomUsers[roomCode].push({
      socketId: socket.id,
      username: username || 'Học viên ẩn danh',
      status: 'Tạm dừng'
    });

    io.to(roomCode).emit('room-users-update', roomUsers[roomCode]);

    io.to(roomCode).emit('receive-message', {
      id: Date.now() + Math.random(),
      system: true,
      text: `${username || 'Một bạn'} đã tham gia phòng học.`
    });
  });

  socket.on('send-message', ({ roomCode, username, text }) => {
    const time = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    io.to(roomCode).emit('receive-message', {
      id: Date.now() + Math.random(),
      senderId: socket.id,
      username,
      text,
      time
    });
  });

  socket.on('change-status', ({ roomCode, status }) => {
    if (roomUsers[roomCode]) {
      roomUsers[roomCode] = roomUsers[roomCode].map(u =>
        u.socketId === socket.id ? { ...u, status } : u
      );
      io.to(roomCode).emit('room-users-update', roomUsers[roomCode]);
    }
  });

  // 3.5. Khi người dùng đặt/cập nhật mục tiêu phiên học
  socket.on('update-goal', ({ roomCode, goal }) => {
    if (roomUsers[roomCode]) {
      roomUsers[roomCode] = roomUsers[roomCode].map(u =>
        u.socketId === socket.id ? { ...u, goal } : u
      );
      io.to(roomCode).emit('room-users-update', roomUsers[roomCode]);
    }
  });

  const handleLeave = () => {
    for (const roomCode in roomUsers) {
      const leavingUser = roomUsers[roomCode].find(u => u.socketId === socket.id);
      if (leavingUser) {
        roomUsers[roomCode] = roomUsers[roomCode].filter(u => u.socketId !== socket.id);
        io.to(roomCode).emit('room-users-update', roomUsers[roomCode]);
        io.to(roomCode).emit('receive-message', {
          id: Date.now() + Math.random(),
          system: true,
          text: `${leavingUser.username} đã rời khỏi phòng.`
        });
      }
      if (roomUsers[roomCode].length === 0) {
        delete roomUsers[roomCode];
      }
    }
  };

  socket.on('leave-room', handleLeave);
  socket.on('disconnect', handleLeave);
});



const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server & Socket.io đang chạy tại http://localhost:${PORT}`);
});