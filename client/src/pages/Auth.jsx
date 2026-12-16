import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Sun, Moon, Sparkles, Timer, Users, Trophy } from 'lucide-react';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const url = isLogin
        ? `${API_URL}/api/auth/login`
        : `${API_URL}/api/auth/register`;

      const res = await axios.post(url, formData);

      if (isLogin) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        navigate('/lobby');
      } else {
        alert('Đăng ký thành công! Hãy đăng nhập.');
        setIsLogin(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra!');
    }
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 flex items-center justify-center p-4 relative ${
        darkMode
          ? 'bg-slate-950 text-white'
          : 'bg-gradient-to-br from-indigo-50/80 via-[#F8FAFC] to-purple-50/80 text-slate-800'
      }`}
    >
      {/* Nút đổi Sáng/Tối góc trên phải */}
      <button
        onClick={toggleTheme}
        className={`fixed top-5 right-5 p-2.5 rounded-xl border transition ${
          darkMode
            ? 'bg-slate-900 border-white/10 text-amber-300 hover:bg-slate-800'
            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 shadow-xs'
        }`}
        title={darkMode ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
      >
        {darkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Cột trái: Giới thiệu giá trị cốt lõi */}
        <div className="hidden lg:block space-y-6 pr-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-600/10 text-indigo-600 border border-indigo-600/20">
            <Sparkles size={13} /> Không gian học tập trực tuyến
          </div>

          <h1 className="text-4xl font-extrabold leading-tight">
            Tập trung sâu hơn khi{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              học cùng đồng bạn
            </span>
          </h1>

          <p className={`text-sm leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            Biến những giờ tự học cô đơn thành phiên làm việc đầy cảm hứng với đồng hồ Pomodoro đồng bộ, mục tiêu công khai và phần thưởng tích lũy mỗi ngày.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 shrink-0">
                <Users size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold">Hiệu ứng Body Doubling</h3>
                <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Học cùng hàng chục bạn học theo từng chủ đề mà không áp lực bật camera.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 shrink-0">
                <Timer size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold">Pomodoro & Ghim mục tiêu</h3>
                <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Cam kết mục tiêu rõ ràng trong từng phiên 25 phút để chống trì hoãn.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 shrink-0">
                <Trophy size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold">Gamification & Không gian riêng</h3>
                <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Tích lũy Xu, duy trì Streak và mở khóa nhạc nền thư giãn cho góc học tập.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Cột phải: Form Đăng nhập / Đăng ký */}
        <div
          className={`border p-8 rounded-3xl w-full max-w-md mx-auto transition-colors duration-300 ${
            darkMode
              ? 'bg-slate-900 border-slate-800 shadow-2xl'
              : 'bg-white border-slate-200/90 shadow-xl shadow-slate-200/50'
          }`}
        >
          <img
            src="/logo.png"
            alt="Study Together Logo"
            className="w-14 h-14 mx-auto mb-3 rounded-2xl object-contain bg-white p-1.5 shadow-sm border border-slate-200/80"
          />
          <h2 className="text-2xl font-extrabold text-center mb-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            Study Together
          </h2>
          <p className={`text-center text-sm mb-6 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {isLogin ? 'Đăng nhập để vào phòng học ảo' : 'Tạo tài khoản mới (+100 Xu khởi đầu)'}
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-500 p-3 rounded-xl text-sm mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <input
                type="text"
                placeholder="Tên hiển thị (VD: Vy)"
                className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white'
                }`}
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />
            )}

            <input
              type="email"
              placeholder="Email"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition ${
                darkMode
                  ? 'bg-slate-800 border-slate-700 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white'
              }`}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Mật khẩu"
                className={`w-full border rounded-xl px-4 py-2.5 pr-11 text-sm focus:outline-none focus:border-indigo-500 transition ${
                  darkMode
                    ? 'bg-slate-800 border-slate-700 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:bg-white'
                }`}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute right-3.5 top-1/2 -translate-y-1/2 transition active:scale-90 ${
                  showPassword
                    ? 'text-indigo-500'
                    : darkMode
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
                title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl shadow-sm shadow-indigo-600/25 transition"
            >
              {isLogin ? 'Đăng nhập' : 'Đăng ký ngay'}
            </button>
          </form>

          <p className={`text-center text-sm mt-6 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {isLogin ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}{' '}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-indigo-600 hover:underline font-semibold"
            >
              {isLogin ? 'Đăng ký' : 'Đăng nhập'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}