const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  coins: { type: Number, default: 100 },
  currentStreak: { type: Number, default: 0 },
  totalMinutes: { type: Number, default: 0 },
  lastStudyDate: { type: String, default: '' },
  // Lịch sử học theo từng ngày: [{ date: "2026-12-05", minutes: 50 }]
  studyHistory: [
    {
      date: { type: String, required: true },
      minutes: { type: Number, default: 0 }
    }
  ],
  unlockedBgs: { type: [String], default: ['bg_default'] },
  activeBg: { type: String, default: 'bg_default' },
  unlockedSounds: { type: [String], default: ['rain', 'lofi', 'fire'] },
  activeSounds: { type: [String], default: ['rain', 'lofi', 'fire'] }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);