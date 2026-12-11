import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';

export default function PomodoroTimer({ onStatusChange, onFocusComplete }) {
  const [mode, setMode] = useState('focus'); // 'focus' (25p) | 'break' (5p)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const alarmRef = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'));

  useEffect(() => {
    if (!onStatusChange) return;
    if (!isRunning) {
      onStatusChange('Tạm dừng');
    } else {
      onStatusChange(mode === 'focus' ? 'Đang tập trung' : 'Đang nghỉ ngơi');
    }
  }, [isRunning, mode]);

  useEffect(() => {
    let timer = null;
    if (isRunning && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isRunning) {
      setIsRunning(false);
      alarmRef.current.play().catch(() => {});

      if (mode === 'focus') {
        if (onFocusComplete) onFocusComplete();
      } else {
        alert('⏰ Hết giờ nghỉ! Quay lại học thôi.');
      }
    }
    return () => clearInterval(timer);
  }, [isRunning, secondsLeft, mode]);

  const switchMode = (newMode) => {
    setIsRunning(false);
    setMode(newMode);
    setSecondsLeft(newMode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-md border border-white/10 p-8 rounded-3xl text-center shadow-2xl w-full max-w-md">
      <div className="flex justify-center gap-2 mb-6">
        <button
          onClick={() => switchMode('focus')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${mode === 'focus' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          Tập trung (25p)
        </button>
        <button
          onClick={() => switchMode('break')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${mode === 'break' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          Nghỉ ngắn (5p)
        </button>
      </div>

      <div className="text-7xl sm:text-8xl font-bold tracking-tight font-mono my-6 text-white">
        {formatTime(secondsLeft)}
      </div>

      <div className="flex justify-center gap-4">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className="flex items-center gap-2 bg-white text-slate-950 hover:bg-slate-200 px-8 py-3 rounded-2xl font-bold text-lg transition"
        >
          {isRunning ? <><Pause size={20} /> Tạm dừng</> : <><Play size={20} /> Bắt đầu</>}
        </button>
        <button
          onClick={() => switchMode(mode)}
          className="bg-slate-800/80 hover:bg-slate-700 p-3.5 rounded-2xl text-slate-300 transition"
          title="Đặt lại"
        >
          <RotateCcw size={22} />
        </button>
      </div>
    </div>
  );
}