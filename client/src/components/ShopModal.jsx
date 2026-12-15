import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import { X, Coins, Check, Lock, Image as ImageIcon, Music } from 'lucide-react';
import { BACKGROUNDS, SOUNDS } from '../data/storeItems';

export default function ShopModal({ isOpen, onClose, user, onUserUpdate }) {
  const [tab, setTab] = useState('bg'); // 'bg' | 'sound'
  const [loadingId, setLoadingId] = useState('');
  const token = localStorage.getItem('token');

  if (!isOpen) return null;

  const unlockedBgs = user?.unlockedBgs || ['bg_default'];
  const unlockedSounds = user?.unlockedSounds || ['rain', 'lofi', 'fire'];

  const handleBuy = async (itemId) => {
    setLoadingId(itemId);
    try {
      const res = await axios.post(
        `${API_URL}/api/users/buy-item`,
        { itemId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      localStorage.setItem('user', JSON.stringify(res.data.user));
      onUserUpdate(res.data.user);
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể mua vật phẩm!');
    } finally {
      setLoadingId('');
    }
  };

  const handleEquipBg = async (bgId) => {
    try {
      const res = await axios.post(
        `${API_URL}/api/users/equip-bg`,
        { bgId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      localStorage.setItem('user', JSON.stringify(res.data.user));
      onUserUpdate(res.data.user);
    } catch (err) {
      alert('Lỗi đổi hình nền!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-2xl p-6 text-white shadow-2xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-5">
          <div>
            <h2 className="text-xl font-bold">Cửa hàng Không gian học</h2>
            <p className="text-xs text-slate-400">Dùng Xu tích lũy từ Pomodoro để mở khóa hình nền và âm thanh mới</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-amber-500/20 border border-amber-400/30 text-amber-300 px-3 py-1.5 rounded-xl text-sm font-bold">
              <Coins size={16} /> {user?.coins || 0} Xu
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-xl text-slate-400">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setTab('bg')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${tab === 'bg' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'}`}
          >
            <ImageIcon size={16} /> Hình nền phòng ({unlockedBgs.length}/{BACKGROUNDS.length})
          </button>
          <button
            onClick={() => setTab('sound')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${tab === 'sound' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'}`}
          >
            <Music size={16} /> Nhạc & Âm thanh ({unlockedSounds.length}/{SOUNDS.length})
          </button>
        </div>

        {/* Nội dung Tab Hình nền */}
        {tab === 'bg' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[380px] overflow-y-auto pr-1">
            {BACKGROUNDS.map(bg => {
              const isOwned = unlockedBgs.includes(bg.id);
              const isEquipped = (user?.activeBg || 'bg_default') === bg.id;
              return (
                <div key={bg.id} className="bg-slate-950/60 border border-white/10 rounded-2xl overflow-hidden flex flex-col">
                  <img src={bg.url} alt={bg.name} className="h-32 w-full object-cover" />
                  <div className="p-3.5 flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold text-sm">{bg.name}</h4>
                      <span className="text-xs text-amber-400">{bg.price === 0 ? 'Mặc định' : `${bg.price} Xu`}</span>
                    </div>
                    {isEquipped ? (
                      <span className="flex items-center gap-1 text-xs bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 px-3 py-1.5 rounded-lg font-medium">
                        <Check size={14} /> Đang dùng
                      </span>
                    ) : isOwned ? (
                      <button
                        onClick={() => handleEquipBg(bg.id)}
                        className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg font-medium transition"
                      >
                        Áp dụng
                      </button>
                    ) : (
                      <button
                        disabled={loadingId === bg.id}
                        onClick={() => handleBuy(bg.id)}
                        className="flex items-center gap-1 text-xs bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded-lg font-semibold transition"
                      >
                        <Lock size={13} /> Mở khóa
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Nội dung Tab Nhạc nền */}
        {tab === 'sound' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
            {SOUNDS.map(sound => {
              const isOwned = unlockedSounds.includes(sound.id);
              return (
                <div key={sound.id} className="bg-slate-950/60 border border-white/10 p-4 rounded-2xl flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold text-sm flex items-center gap-2">
                      <Music size={15} className="text-indigo-400" /> {sound.name}
                    </h4>
                    <span className="text-xs text-amber-400">{sound.price === 0 ? 'Miễn phí' : `${sound.price} Xu`}</span>
                  </div>
                  {isOwned ? (
                    <span className="flex items-center gap-1 text-xs bg-emerald-600/20 text-emerald-300 px-3 py-1.5 rounded-lg">
                      <Check size={14} /> Đã sở hữu
                    </span>
                  ) : (
                    <button
                      disabled={loadingId === sound.id}
                      onClick={() => handleBuy(sound.id)}
                      className="flex items-center gap-1 text-xs bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded-lg font-semibold transition"
                    >
                      <Lock size={13} /> Mở khóa
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}