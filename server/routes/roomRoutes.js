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
    // Lấy phòng công khai, kèm thông tin tên chủ phòng (populate)
    const rooms = await Room.find({ isPrivate: false })
      .populate('hostId', 'username')
      .sort({ createdAt: -1 }); // Phòng mới tạo hiện lên đầu
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách phòng', error: error.message });
  }
});

// 2. TẠO PHÒNG HỌC MỚI (Yêu cầu đăng nhập qua middleware 'protect')
router.post('/', protect, async (req, res) => {
  try {
    const { name, category, backgroundUrl, isPrivate } = req.body;

    const newRoom = await Room.create({
      roomCode: generateRoomCode(),
      name,
      category,
      backgroundUrl: backgroundUrl || '/backgrounds/lofi-rain.jpg',
      isPrivate: isPrivate || false,
      hostId: req.user.id // Lấy từ token đã giải mã ở middleware
    });

    res.status(201).json(newRoom);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi tạo phòng mới', error: error.message });
  }
});

module.exports = router;