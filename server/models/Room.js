const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomCode: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { type: String, enum: ['Lập trình', 'Ngoại ngữ', 'Ôn thi', 'Đọc sách'], default: 'Ôn thi' },
  hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  backgroundUrl: { type: String, default: '/backgrounds/lofi-rain.jpg' },
  isPrivate: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);