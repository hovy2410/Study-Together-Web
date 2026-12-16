const express = require('express');
const Room = require('../models/Room');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Hàm phụ trợ sinh mã phòng 6 ký tự (VD: "A8K9P2")
const generateRoomCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// 1. LẤY DANH SÁCH PHÒNG CÔNG KHAI (Cho trang Lobby)
router.get('/', async (req, res) => {
  try {
    const rooms = await Room.find()
      .populate('host', 'username')
      .sort({ createdAt: -1 });
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi lấy danh sách phòng' });
  }
});

// 2. TẠO PHÒNG HỌC MỚI (Yêu cầu đăng nhập qua middleware 'protect')
router.post('/', protect, async (req, res) => {
  try {
    const { name, topic } = req.body;
    const roomCode = generateRoomCode();

    const newRoom = await Room.create({
      name,
      topic: topic || 'Khác',
      roomCode,
      host: req.user._id || req.user.id
    });

    const populatedRoom = await Room.findById(newRoom._id).populate('host', 'username');
    res.status(201).json(populatedRoom);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi tạo phòng học' });
  }
});

module.exports = router;