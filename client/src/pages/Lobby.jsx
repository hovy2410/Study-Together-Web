import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';
import { Plus, Users, LogOut, Coins, Flame, Trophy, Clock, Search } from 'lucide-react';
import StudyStatsChart from '../components/StudyStatsChart';

export default function Lobby() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const [user] = useState(() => JSON.parse(localStorage.getItem('user')));

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRoom, setNewRoom] = useState({ name: '', topic: 'Lập trình' });

  const topics = ['Tất cả', 'Lập trình', 'Ngoại ngữ', 'Ôn thi', 'Đọc sách', 'Khác'];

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

  const [stats, setStats] = useState(null);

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

  // Lọc danh sách phòng dựa trên chủ đề và tìm kiếm
  const filteredRooms = rooms.filter(room => {
    const matchTopic = selectedTopic === 'Tất cả' || room.topic === selectedTopic;
    const cleanQuery = searchQuery.trim().toLowerCase().replace(/^#/, '');
    const matchSearch =
      !cleanQuery ||
      room.name.toLowerCase().includes(cleanQuery) ||
      room.roomCode.toLowerCase().includes(cleanQuery);
  return matchTopic && matchSearch;
});

  // Huy chương cho Top 1, 2, 3
  const getRankBadge = (index) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return `#${index + 1}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Study Together
          </h1>
          <p className="text-sm text-slate-400">Chào mừng trở lại, <b className="text-white">{user?.username}</b>!</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 bg-amber-500/15 border border-amber-400/30 text-amber-300 px-3.5 py-2 rounded-xl text-sm font-semibold">
            <Coins size={16} /> {user?.coins || 0} Xu
          </div>
          <div className="flex items-center gap-1.5 bg-orange-500/15 border border-orange-400/30 text-orange-300 px-3.5 py-2 rounded-xl text-sm font-semibold">
            <Flame size={16} /> {user?.currentStreak || 0} ngày
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-xl text-sm font-semibold transition"
          >
            <Plus size={18} /> Tạo phòng học
          </button>
          <button
            onClick={handleLogout}
            className="p-2 bg-slate-900 hover:bg-slate-800 border border-white/10 rounded-xl text-slate-400 hover:text-red-400 transition"
            title="Đăng xuất"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Bố cục 2 cột chính: Bên trái Danh sách phòng (2/3) - Bên phải Bảng xếp hạng (1/3) */}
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
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-white/5'
                  }`}>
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
                className="w-full bg-slate-900/90 border border-white/10 focus:border-indigo-500 rounded-xl pl-9 pr-3 py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none transition"
              />
            </div>
          </div>

          {/* Lưới các phòng */}
          {loading ? (
            <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-12 text-center text-slate-400 animate-pulse">
              Đang kết nối máy chủ và tải danh sách phòng học...
            </div>
          ) : filteredRooms.length === 0 ? (
            <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-12 text-center text-slate-400">
              Chưa có phòng học nào ở chủ đề này. Hãy bấm <b>Tạo phòng học</b> để mở phòng mới nhé!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRooms.map(room => (
                <div
                  key={room._id}
                  className="bg-slate-900/80 border border-white/10 hover:border-indigo-500/50 p-5 rounded-2xl flex flex-col justify-between transition"
                >
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <span className="text-xs font-medium bg-indigo-500/20 text-indigo-300 px-2.5 py-1 rounded-lg">
                        {room.topic}
                      </span>
                      <span className="text-xs font-mono text-slate-400">#{room.roomCode}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white mb-1">{room.name}</h3>
                    <p className="text-xs text-slate-400">Chủ phòng: {room.host?.username || 'Ẩn danh'}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/5 flex justify-between items-center">
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Users size={14} className="text-emerald-400" /> Sẵn sàng
                    </span>
                    <button
                      onClick={() => navigate(`/room/${room.roomCode}`, { state: { room } })}
                      className="bg-white text-slate-950 hover:bg-slate-200 px-4 py-1.5 rounded-xl text-sm font-bold transition"
                    >
                      Tham gia
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* CỘT PHẢI: Biểu đồ & Bảng xếp hạng */}
        <div>
        
  <StudyStatsChart stats={stats} />

  {/* Khung bao ngoài chung cho cả Tiêu đề và Danh sách */}
  <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-5 h-fit">
    <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-white/10">
      <Trophy size={20} className="text-amber-400" />
      <div>
        <h2 className="font-bold text-lg text-white">Bảng xếp hạng</h2>
        <p className="text-xs text-slate-400">Top 10 học viên tập trung nhiều nhất</p>
      </div>
    </div>

    {leaderboard.length === 0 ? (
      <p className="text-sm text-slate-500 text-center py-8">Chưa có dữ liệu xếp hạng.</p>
    ) : (
      <div className="space-y-2.5">
        {leaderboard.map((item, index) => {
          const isCurrentUser = item._id === user?.id;
          return (
            <div
              key={item._id}
              className={`flex items-center justify-between p-3 rounded-xl border transition ${
                isCurrentUser
                  ? 'bg-indigo-600/20 border-indigo-400/40'
                  : 'bg-slate-950/50 border-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-7 text-center font-bold text-sm">
                  {getRankBadge(index)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                    {item.username}
                    {isCurrentUser && (
                      <span className="text-[10px] bg-indigo-500 text-white px-1.5 py-0.5 rounded">Bạn</span>
                    )}
                  </p>
                  <span className="text-xs text-orange-400 flex items-center gap-1">
                    <Flame size={12} /> {item.currentStreak || 0} ngày streak
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="flex items-center gap-1 text-sm font-bold text-emerald-400">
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
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateRoom} className="bg-slate-900 border border-white/10 p-6 rounded-2xl w-full max-w-md space-y-4">
            <h2 className="text-xl font-bold">Tạo phòng học mới</h2>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Tên phòng học</label>
              <input
                type="text"
                required
                placeholder="VD: Cày ReactJS xuyên đêm..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                value={newRoom.name}
                onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Chủ đề</label>
              <select
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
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
                className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:bg-slate-800"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 px-5 py-2 rounded-xl text-sm font-semibold"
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