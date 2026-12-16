import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import axios from 'axios';
import { API_URL } from '../config';
import { ArrowLeft, Users, Coins, Flame, Store, Target, Copy, Check, Sun, Moon } from 'lucide-react';
import PomodoroTimer from '../components/PomodoroTimer';
import TodoList from '../components/TodoList';
import MusicMixer from '../components/MusicMixer';
import RoomChat from '../components/RoomChat';
import ShopModal from '../components/ShopModal';
import { BACKGROUNDS } from '../data/storeItems';

export default function StudyRoom() {
  const { roomCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const room = location.state?.room;
  const token = localStorage.getItem('token');

  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('user')));
  const [socket, setSocket] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [rewardBanner, setRewardBanner] = useState('');
  const [isShopOpen, setIsShopOpen] = useState(false);

  const [myGoal, setMyGoal] = useState('');
  const [copied, setCopied] = useState(false);

  const activeBgObj = BACKGROUNDS.find(b => b.id === (currentUser?.activeBg || 'bg_default')) || BACKGROUNDS[0];

  useEffect(() => {
    const newSocket = io(API_URL);
    setSocket(newSocket);

    newSocket.emit('join-room', {
      roomCode,
      username: currentUser?.username || 'Khách'
    });

    newSocket.on('room-users-update', (usersList) => {
      setParticipants(usersList);
    });

    return () => {
      newSocket.emit('leave-room');
      newSocket.disconnect();
    };
  }, [roomCode]);

  const handleStatusChange = (status) => {
    if (socket) socket.emit('change-status', { roomCode, status });
  };

  const handleGoalSubmit = (e) => {
    e.preventDefault();
    if (!socket) return;
    socket.emit('update-goal', { roomCode, goal: myGoal.trim() });
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFocusComplete = async () => {
    if (!token) return;
    try {
      const res = await axios.post(
        `${API_URL}/api/users/complete-session`,
        { minutes: 25 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCurrentUser(res.data.user);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      const streakText = res.data.streakIncreased ? ` Chuỗi học tăng lên ${res.data.user.currentStreak} ngày!` : '';
      setRewardBanner(`🎉 Hoàn thành phiên học! +25 Xu.${streakText}`);
      setTimeout(() => setRewardBanner(''), 6000);
    } catch (err) {
      console.error('Lỗi nhận thưởng:', err);
    }
  };

  const getStatusDot = (status) => {
    if (status === 'Đang tập trung') return 'bg-emerald-500 animate-pulse';
    if (status === 'Đang nghỉ ngơi') return 'bg-amber-400';
    return 'bg-slate-400';
  };

  // Lớp phủ nền sáng thoáng đãng ban ngày hoặc dịu tối ban đêm
  const backgroundOverlay = darkMode
    ? 'linear-gradient(rgba(2, 6, 23, 0.72), rgba(2, 6, 23, 0.85))'
    : 'linear-gradient(rgba(248, 250, 252, 0.78), rgba(241, 245, 249, 0.88))';

  const glassCardClass = darkMode
    ? 'bg-slate-900/75 border-white/10 text-white'
    : 'bg-white/85 border-slate-200/90 text-slate-800 shadow-xs';

  return (
    <div
      className={`min-h-screen flex flex-col justify-between p-6 bg-cover bg-center relative transition-all duration-500 ${
        darkMode ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-800'
      }`}
      style={{ backgroundImage: `${backgroundOverlay}, url('${activeBgObj.url}')` }}
    >
      {rewardBanner && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 border border-emerald-300/40 text-white px-6 py-3 rounded-2xl shadow-2xl font-semibold animate-bounce">
          {rewardBanner}
        </div>
      )}

      {/* Top Bar */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/lobby')}
            className={`flex items-center gap-2 backdrop-blur-md border px-4 py-2 rounded-xl text-sm font-medium transition ${
              darkMode
                ? 'bg-slate-900/75 hover:bg-slate-800 border-white/10 text-white'
                : 'bg-white/90 hover:bg-white border-slate-200 text-slate-700 shadow-xs'
            }`}
          >
            <ArrowLeft size={16} /> Rời phòng
          </button>

          {/* Nút Copy mã phòng */}
          <button
            onClick={handleCopyCode}
            className={`flex items-center gap-1.5 backdrop-blur-md border px-3 py-2 rounded-xl text-xs font-mono font-semibold transition ${
              darkMode
                ? 'bg-slate-900/75 hover:bg-slate-800 border-white/10 text-indigo-300'
                : 'bg-white/90 hover:bg-white border-slate-200 text-indigo-600 shadow-xs'
            }`}
            title="Sao chép mã phòng để mời bạn bè"
          >
            #{roomCode}
            {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
          </button>

          {/* Hiển thị Tên phòng & Chủ đề */}
          {room && (
            <div
              className={`hidden sm:flex items-center gap-2 backdrop-blur-md border px-3.5 py-2 rounded-xl text-xs ${glassCardClass}`}
            >
              <span className="font-bold truncate max-w-[180px]">{room.name}</span>
              <span
                className={`px-2 py-0.5 rounded-md font-semibold ${
                  darkMode ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
                }`}
              >
                {room.topic}
              </span>
            </div>
          )}
        </div>

        {/* Thành viên đang học + Mục tiêu của từng người */}
        <div
          className={`flex items-center gap-2 backdrop-blur-md border px-4 py-2 rounded-xl text-sm max-w-2xl flex-wrap ${glassCardClass}`}
        >
          <Users size={16} className="text-emerald-500 shrink-0" />
          <span className={`font-medium ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
            {participants.length} đang học:
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            {participants.map((p) => (
              <span
                key={p.socketId}
                className={`flex items-center gap-1.5 border px-3 py-1 rounded-full text-xs ${
                  darkMode
                    ? 'bg-slate-800/90 border-white/10 text-slate-200'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${getStatusDot(p.status)}`} />
                <b>{p.username}</b>
                {p.goal ? (
                  <span className={`font-medium ${darkMode ? 'text-indigo-300' : 'text-indigo-600'}`}>
                    • 🎯 {p.goal}
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400">({p.status})</span>
                )}
              </span>
            ))}
          </div>
        </div>

        {/* Nút Sáng/Tối + Cửa hàng + Xu & Streak */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-xl backdrop-blur-md border transition ${
              darkMode
                ? 'bg-slate-900/75 border-white/10 text-amber-300 hover:bg-slate-800'
                : 'bg-white/90 border-slate-200 text-slate-600 hover:bg-white shadow-xs'
            }`}
            title={darkMode ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            onClick={() => setIsShopOpen(true)}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl text-sm font-semibold shadow-sm transition"
          >
            <Store size={15} /> Cửa hàng
          </button>

          <div
            className={`flex items-center gap-1.5 border px-3 py-1.5 rounded-xl text-sm font-semibold backdrop-blur-md ${
              darkMode
                ? 'bg-amber-500/20 border-amber-400/30 text-amber-300'
                : 'bg-amber-50/95 border-amber-200 text-amber-700 shadow-xs'
            }`}
          >
            <Coins size={15} className="text-amber-500" /> <span>{currentUser?.coins || 0}</span>
          </div>

          <div
            className={`flex items-center gap-1.5 border px-3 py-1.5 rounded-xl text-sm font-semibold backdrop-blur-md ${
              darkMode
                ? 'bg-orange-500/20 border-orange-400/30 text-orange-300'
                : 'bg-orange-50/95 border-orange-200 text-orange-700 shadow-xs'
            }`}
          >
            <Flame size={15} className="text-orange-500" /> <span>{currentUser?.currentStreak || 0}</span>
          </div>
        </div>
      </div>

     {/* Khu vực 3 cột ở giữa */}
      <div className="flex flex-col xl:flex-row items-center justify-center gap-6 my-auto py-6">
        <TodoList darkMode={darkMode} />

        {/* Cột giữa: Ô nhập mục tiêu công khai + Đồng hồ Pomodoro */}
        <div className="flex flex-col items-center gap-4 w-full max-w-md">
          <form
            onSubmit={handleGoalSubmit}
            className={`w-full flex gap-2 backdrop-blur-md border p-2 rounded-2xl ${glassCardClass}`}
          >
            <div className="flex items-center pl-2 text-indigo-500">
              <Target size={18} />
            </div>
            <input
              type="text"
              maxLength={45}
              placeholder="Mục tiêu phiên này của bạn là gì?"
              className={`flex-1 bg-transparent text-sm focus:outline-none ${
                darkMode ? 'text-white placeholder-slate-400' : 'text-slate-800 placeholder-slate-400'
              }`}
              value={myGoal}
              onChange={(e) => setMyGoal(e.target.value)}
            />
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-xl transition"
            >
              Ghim
            </button>
          </form>

          <PomodoroTimer
            onStatusChange={handleStatusChange}
            onFocusComplete={handleFocusComplete}
            darkMode={darkMode}
          />
        </div>

        <RoomChat socket={socket} roomCode={roomCode} username={currentUser?.username} darkMode={darkMode} />
      </div>
      
      {/* Bottom Bar */}
      <div className="flex justify-start">
        <MusicMixer unlockedSounds={currentUser?.unlockedSounds} />
      </div>

      <ShopModal
        isOpen={isShopOpen}
        onClose={() => setIsShopOpen(false)}
        user={currentUser}
        onUserUpdate={(updatedUser) => setCurrentUser(updatedUser)}
      />
    </div>
  );
}