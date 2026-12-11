const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authRaw = require('../middleware/authMiddleware');

const authMiddleware = typeof authRaw === 'function' ? authRaw : Object.values(authRaw)[0];

// Danh mục vật phẩm trên Server để chống sửa giá từ Frontend
const SHOP_CATALOG = {
  // Hình nền
  bg_default: { type: 'bg', price: 0 },
  bg_cafe: { type: 'bg', price: 50 },
  bg_library: { type: 'bg', price: 80 },
  bg_nightcity: { type: 'bg', price: 120 },
  // Nhạc nền
  rain: { type: 'sound', price: 0 },
  lofi: { type: 'sound', price: 0 },
  fire: { type: 'sound', price: 0 },
  ocean: { type: 'sound', price: 40 },
  piano: { type: 'sound', price: 70 },
  cafe_ambience: { type: 'sound', price: 90 }
};

const getVietnamDates = () => {
  const now = new Date();
  const vnTime = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const today = vnTime.toISOString().split('T')[0];
  const yesterdayTime = new Date(vnTime.getTime() - 24 * 60 * 60 * 1000);
  const yesterday = yesterdayTime.toISOString().split('T')[0];
  return { today, yesterday };
};

const formatUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  coins: user.coins,
  currentStreak: user.currentStreak,
  totalMinutes: user.totalMinutes || 0,
  unlockedBgs: user.unlockedBgs || ['bg_default'],
  activeBg: user.activeBg || 'bg_default',
  unlockedSounds: user.unlockedSounds || ['rain', 'lofi', 'fire'],
  activeSounds: user.activeSounds || ['rain', 'lofi', 'fire']
});

// 1. POST /api/users/complete-session - Nhận thưởng Pomodoro
router.post('/complete-session', authMiddleware, async (req, res) => {
  try {
    const { minutes = 25 } = req.body;
    const userId = req.user?.id || req.user?._id || req.userId;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng!' });

    const { today, yesterday } = getVietnamDates();
    const earnedCoins = 25;

    user.coins += earnedCoins;
    user.totalMinutes = (user.totalMinutes || 0) + minutes;
    // Cập nhật lịch sử học theo ngày
    if (!user.studyHistory) user.studyHistory = [];
    const todayRecord = user.studyHistory.find(item => item.date === today);
    if (todayRecord) {
      todayRecord.minutes += minutes;
    } else {
      user.studyHistory.push({ date: today, minutes });
    }

    let streakIncreased = false;
    if (user.lastStudyDate === today) {
      // Giữ nguyên streak
    } else if (user.lastStudyDate === yesterday) {
      user.currentStreak += 1;
      user.lastStudyDate = today;
      streakIncreased = true;
    } else {
      user.currentStreak = 1;
      user.lastStudyDate = today;
      streakIncreased = true;
    }

    await user.save();
    res.json({
      message: `Chúc mừng! Bạn nhận được +${earnedCoins} Xu!`,
      streakIncreased,
      user: formatUser(user)
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi server khi cộng thưởng!' });
  }
});

// 2. POST /api/users/buy-item - Mua hình nền hoặc nhạc nền bằng Xu
router.post('/buy-item', authMiddleware, async (req, res) => {
  try {
    const { itemId } = req.body;
    const item = SHOP_CATALOG[itemId];
    if (!item) return res.status(400).json({ message: 'Vật phẩm không tồn tại!' });

    const userId = req.user?.id || req.user?._id || req.userId;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng!' });

    if (item.type === 'bg' && user.unlockedBgs.includes(itemId)) {
      return res.status(400).json({ message: 'Bạn đã sở hữu hình nền này rồi!' });
    }
    if (item.type === 'sound' && user.unlockedSounds.includes(itemId)) {
      return res.status(400).json({ message: 'Bạn đã sở hữu âm thanh này rồi!' });
    }
    if (user.coins < item.price) {
      return res.status(400).json({ message: 'Bạn không đủ Xu để mở khóa!' });
    }

    user.coins -= item.price;
    if (item.type === 'bg') {
      user.unlockedBgs.push(itemId);
      user.activeBg = itemId; // Tự động áp dụng ngay sau khi mua
    } else {
      user.unlockedSounds.push(itemId);
    }

    await user.save();
    res.json({ message: 'Mở khóa thành công!', user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi khi mua vật phẩm!' });
  }
});

// 3. POST /api/users/equip-bg - Đổi hình nền đang sử dụng
router.post('/equip-bg', authMiddleware, async (req, res) => {
  try {
    const { bgId } = req.body;
    const userId = req.user?.id || req.user?._id || req.userId;
    const user = await User.findById(userId);

    if (!user.unlockedBgs.includes(bgId)) {
      return res.status(403).json({ message: 'Bạn chưa mở khóa hình nền này!' });
    }

    user.activeBg = bgId;
    await user.save();
    res.json({ user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi đổi hình nền!' });
  }
});

// 4. GET /api/users/leaderboard - Top 10 học viên chăm chỉ nhất
router.get('/leaderboard', async (req, res) => {
  try {
    const topUsers = await User.find({})
      .select('username totalMinutes currentStreak coins')
      .sort({ totalMinutes: -1, currentStreak: -1 })
      .limit(10);
    res.json(topUsers);
  } catch (err) {
    res.status(500).json({ message: 'Lỗi tải bảng xếp hạng!' });
  }
});

// 5. GET /api/users/stats - Lấy thống kê 7 ngày gần nhất của user
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id || req.userId;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng!' });

    const historyMap = {};
    (user.studyHistory || []).forEach(item => {
      historyMap[item.date] = item.minutes;
    });

    // Tạo mảng 7 ngày gần nhất theo giờ Việt Nam
    const last7Days = [];
    const now = new Date();
    const vnNow = new Date(now.getTime() + 7 * 60 * 60 * 1000);

    for (let i = 6; i >= 0; i--) {
      const d = new Date(vnNow.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD
      const label = `${d.getUTCDate()}/${d.getUTCMonth() + 1}`; // DD/MM
      last7Days.push({
        date: dateStr,
        label,
        minutes: historyMap[dateStr] || 0
      });
    }

    res.json({
      totalMinutes: user.totalMinutes || 0,
      currentStreak: user.currentStreak || 0,
      coins: user.coins || 0,
      last7Days
    });
  } catch (err) {
    res.status(500).json({ message: 'Lỗi tải thống kê học tập!' });
  }
});

module.exports = router;