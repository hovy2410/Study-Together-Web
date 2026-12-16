import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';
import { Plus, Users, LogOut, Coins, Flame, Trophy, Clock, Search, Sun, Moon, Sparkles } from 'lucide-react';
import StudyStatsChart from '../components/StudyStatsChart';

export default function Lobby() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const [user] = useState(() => JSON.parse(localStorage.getItem('user')));

  // Theme Sáng (mặc định giúp tỉnh táo học tập) / Tối (cho người học khuya)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRoom, setNewRoom] = useState({ name: '', topic: 'Lập trình' });
  const [stats, setStats] = useState(null);

  const topics = ['Tất cả', 'Lập trình', 'Ngoại ngữ', 'Ôn thi', 'Đọc sách', 'Khác'];

  // Bảng màu phân loại chủ đề trực quan (Color-coded)
  const getTopicBadgeStyle = (topic) => {
    if (darkMode) {
      switch (topic) {
        case 'Lập trình': return 'bg-sky-500/20 text-sky-300 border-sky-400/30';
        case 'Ngoại ngữ': return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30';
        case 'Ôn thi': return 'bg-amber-500/20 text-amber-300 border-amber-400/30';
        case 'Đọc sách': return 'bg-purple-500/20 text-purple-300 border-purple-400/30';
        default: return 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30';
      }
    }
    switch (topic) {
      case 'Lập trình': return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Ngoại ngữ': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Ôn thi': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Đọc sách': return 'bg-purple-50 text-purple-700 border-purple-200';
      default: return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    }
  };

  const fetchRooms = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/rooms`);
      setRooms(res.data);
    } catch (err) {
      console.error('Lỗi tải danh sách phòng:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/users/leaderboard`);
      setLeaderboard(res.data);
    } catch (err) {
      console.error('Lỗi tải bảng xếp hạng:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/users/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(res.data);
    } catch (err) {
      console.error('Lỗi tải thống kê:', err);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/');
      return;
    }
    fetchRooms();
    fetchLeaderboard();
    fetchStats();
  }, []);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!newRoom.name.trim()) return;
    try {
      const res = await axios.post(`${API_URL}/api/rooms`, newRoom, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsModalOpen(false);
      setNewRoom({ name: '', topic: 'Lập trình' });
      navigate(`/room/${res.data.roomCode}`, { state: { room: res.data } });
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi tạo phòng!');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const filteredRooms = rooms.filter(room => {
    const matchTopic = selectedTopic === 'Tất cả' || room.topic === selectedTopic;
    const cleanQuery = searchQuery.trim().toLowerCase().replace(/^#/, '');
    const matchSearch =
      !cleanQuery ||
      room.name.toLowerCase().includes(cleanQuery) ||
      room.roomCode.toLowerCase().includes(cleanQuery);
    return matchTopic && matchSearch;
  });

  const getRankBadge = (index) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return `#${index + 1}`;
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 p-6 ${
        darkMode ? 'bg-slate-950 text-white' : 'bg-[#F8FAFC] text-slate-800'
      }`}
    >
      {/* Header */}
      <div
        className={`max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-4 pb-6 border-b ${
          darkMode ? 'border-white/10' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Study Together Logo"
            className="w-10 h-10 rounded-xl object-contain bg-white p-1 shadow-xs border border-slate-200/70"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                Study Together
              </h1>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  darkMode
                    ? 'bg-indigo-500/20 text-indigo-300'
                    : 'bg-indigo-100 text-indigo-700'
                }`}
              >
                <Sparkles size={11} /> Focus Space
              </span>
            </div>
            <p className={`text-sm mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Chào mừng trở lại, <b className={darkMode ? 'text-white' : 'text-slate-900'}>{user?.username}</b>! Hôm nay bạn muốn chinh phục mục tiêu gì?
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border ${
              darkMode
                ? 'bg-amber-500/15 border-amber-400/30 text-amber-300'
                : 'bg-amber-50 border-amber-200 text-amber-700 shadow-xs'
            }`}
          >
            <Coins size={16} className="text-amber-500" /> {user?.coins || 0} Xu
          </div>

          <div
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border ${
              darkMode
                ? 'bg-orange-500/15 border-orange-400/30 text-orange-300'
                : 'bg-orange-50 border-orange-200 text-orange-700 shadow-xs'
            }`}
          >
            <Flame size={16} className="text-orange-500" /> {user?.currentStreak || 0} ngày
          </div>

          {/* Nút chuyển đổi Sáng / Tối */}
          <button
            onClick={toggleTheme}
            className={`p-2.5 rounded-xl border transition ${
              darkMode
                ? 'bg-slate-900 border-white/10 text-amber-300 hover:bg-slate-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 shadow-xs'
            }`}
            title={darkMode ? 'Chuyển sang giao diện Sáng (Tỉnh táo)' : 'Chuyển sang giao diện Tối (Học đêm)'}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-indigo-600/20 transition"
          >
            <Plus size={18} /> Tạo phòng học
          </button>

          <button
            onClick={handleLogout}
            className={`p-2.5 rounded-xl border transition ${
              darkMode
                ? 'bg-slate-900 hover:bg-slate-800 border-white/10 text-slate-400 hover:text-red-400'
                : 'bg-white hover:bg-red-50 border-slate-200 text-slate-500 hover:text-red-600 shadow-xs'
            }`}
            title="Đăng xuất"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Bố cục 2 cột chính */}
      <div className="max-w-7xl mx-auto mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* CỘT TRÁI: Danh sách phòng học */}
        <div className="lg:col-span-2">
          {/* Bộ lọc chủ đề & Thanh tìm kiếm */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2 flex-wrap">
              {topics.map(topic => (
                <button
                  key={topic}
                  onClick={() => setSelectedTopic(topic)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition ${
                    selectedTopic === topic
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                      : darkMode
                      ? 'bg-slate-900 text-slate-400 hover:text-white border border-white/5'
                      : 'bg-white text-slate-600 hover:text-indigo-600 border border-slate-200 shadow-2xs'
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>

            {/* Ô tìm kiếm tên hoặc mã phòng */}
            <div className="relative w-full sm:w-60 shrink-0">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm tên hoặc #mã phòng..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-indigo-500 transition border ${
                  darkMode
                    ? 'bg-slate-900/90 border-white/10 text-white placeholder-slate-500'
                    : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400 shadow-2xs'
                }`}
              />
            </div>
          </div>

          {/* Lưới các phòng */}
          {loading ? (
            <div
              className={`border rounded-2xl p-12 text-center animate-pulse ${
                darkMode
                  ? 'bg-slate-900/50 border-white/10 text-slate-400'
                  : 'bg-white border-slate-200 text-slate-500 shadow-xs'
              }`}
            >
              Đang kết nối máy chủ và tải danh sách phòng học...
            </div>
          ) : filteredRooms.length === 0 ? (
            <div
              className={`border rounded-2xl p-12 text-center ${
                darkMode
                  ? 'bg-slate-900/50 border-white/10 text-slate-400'
                  : 'bg-white border-slate-200 text-slate-500 shadow-xs'
              }`}
            >
              Chưa có phòng học nào ở chủ đề này. Hãy bấm <b className="text-indigo-600">Tạo phòng học</b> để mở phòng mới nhé!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRooms.map(room => {
                const hostName = room.host?.username || 'Ẩn danh';
                return (
                  <div
                    key={room._id}
                    className={`border p-5 rounded-2xl flex flex-col justify-between transition duration-200 ${
                      darkMode
                        ? 'bg-slate-900/80 border-white/10 hover:border-indigo-500/50'
                        : 'bg-white border-slate-200/90 hover:border-indigo-300 shadow-xs hover:shadow-md'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${getTopicBadgeStyle(
                            room.topic
                          )}`}
                        >
                          {room.topic || 'Khác'}
                        </span>
                        <span
                          className={`text-xs font-mono px-2 py-0.5 rounded ${
                            darkMode ? 'text-slate-400 bg-white/5' : 'text-slate-500 bg-slate-100'
                          }`}
                        >
                          #{room.roomCode}
                        </span>
                      </div>

                      <h3
                        className={`text-lg font-bold mb-2 line-clamp-1 ${
                          darkMode ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {room.name}
                      </h3>

                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {hostName.charAt(0).toUpperCase()}
                        </div>
                        <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          Chủ phòng: <span className="font-medium">{hostName}</span>
                        </p>
                      </div>
                    </div>

                    <div
                      className={`mt-5 pt-4 border-t flex justify-between items-center ${
                        darkMode ? 'border-white/5' : 'border-slate-100'
                      }`}
                    >
                      <span
                        className={`flex items-center gap-1.5 text-xs font-medium ${
                          darkMode ? 'text-emerald-400' : 'text-emerald-600'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <Users size={14} /> Đang mở cửa
                      </span>
                      <button
                        onClick={() => navigate(`/room/${room.roomCode}`, { state: { room } })}
                        className={`px-4 py-1.5 rounded-xl text-sm font-bold transition ${
                          darkMode
                            ? 'bg-white text-slate-950 hover:bg-slate-200'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs'
                        }`}
                      >
                        Tham gia
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* CỘT PHẢI: Biểu đồ & Bảng xếp hạng */}
        <div className="space-y-6">
          <StudyStatsChart stats={stats} darkMode={darkMode} />

          <div
            className={`border rounded-2xl p-5 h-fit ${
              darkMode
                ? 'bg-slate-900/80 border-white/10'
                : 'bg-white border-slate-200/90 shadow-xs'
            }`}
          >
            <div
              className={`flex items-center gap-2.5 mb-4 pb-3 border-b ${
                darkMode ? 'border-white/10' : 'border-slate-100'
              }`}
            >
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                <Trophy size={20} />
              </div>
              <div>
                <h2 className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  Bảng xếp hạng
                </h2>
                <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Top 10 học viên tập trung nhiều nhất
                </p>
              </div>
            </div>

            {leaderboard.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">Chưa có dữ liệu xếp hạng.</p>
            ) : (
              <div className="space-y-2.5">
                {leaderboard.map((item, index) => {
                  const isCurrentUser = item._id === user?.id;
                  return (
                    <div
                      key={item._id}
                      className={`flex items-center justify-between p-3 rounded-xl border transition ${
                        isCurrentUser
                          ? darkMode
                            ? 'bg-indigo-600/20 border-indigo-400/40'
                            : 'bg-indigo-50/80 border-indigo-200'
                          : darkMode
                          ? 'bg-slate-950/50 border-white/5'
                          : 'bg-slate-50/70 border-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 text-center font-bold text-sm">
                          {getRankBadge(index)}
                        </span>
                        <div>
                          <p
                            className={`text-sm font-semibold flex items-center gap-1.5 ${
                              darkMode ? 'text-white' : 'text-slate-800'
                            }`}
                          >
                            {item.username}
                            {isCurrentUser && (
                              <span className="text-[10px] bg-indigo-600 text-white px-1.5 py-0.5 rounded font-medium">
                                Bạn
                              </span>
                            )}
                          </p>
                          <span className="text-xs text-orange-500 flex items-center gap-1 font-medium">
                            <Flame size={12} /> {item.currentStreak || 0} ngày streak
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`flex items-center gap-1 text-sm font-bold ${
                            darkMode ? 'text-emerald-400' : 'text-emerald-600'
                          }`}
                        >
                          <Clock size={14} /> {item.totalMinutes || 0}p
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Tạo phòng học */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateRoom}
            className={`border p-6 rounded-2xl w-full max-w-md space-y-4 shadow-xl ${
              darkMode
                ? 'bg-slate-900 border-white/10 text-white'
                : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <h2 className="text-xl font-bold">Tạo phòng học mới</h2>
            <div>
              <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Tên phòng học
              </label>
              <input
                type="text"
                required
                placeholder="VD: Ôn thi cuối kì môn Mạng máy tính..."
                className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 ${
                  darkMode
                    ? 'bg-slate-950 border-slate-700 text-white'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
                value={newRoom.name}
                onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Chủ đề
              </label>
              <select
                className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 ${
                  darkMode
                    ? 'bg-slate-950 border-slate-700 text-white'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
                value={newRoom.topic}
                onChange={(e) => setNewRoom({ ...newRoom, topic: e.target.value })}
              >
                {topics.filter(t => t !== 'Tất cả').map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className={`px-4 py-2 rounded-xl text-sm font-medium ${
                  darkMode ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Hủy
              </button>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-sm font-semibold shadow-sm"
              >
                Tạo & Vào phòng
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}