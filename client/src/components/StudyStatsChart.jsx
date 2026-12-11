import { BarChart3 } from 'lucide-react';

export default function StudyStatsChart({ stats }) {
  const days = stats?.last7Days || [];
  const maxMinutes = Math.max(...days.map(d => d.minutes), 60); // Tối thiểu mốc 60p để cột cân đối
  const totalHours = ((stats?.totalMinutes || 0) / 60).toFixed(1);

  return (
    <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-5 mb-6">
      <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <BarChart3 size={20} className="text-indigo-400" />
          <div>
            <h2 className="font-bold text-base text-white">Tiến độ 7 ngày qua</h2>
            <p className="text-xs text-slate-400">Tổng tích lũy: <b className="text-emerald-400">{stats?.totalMinutes || 0} phút</b> ({totalHours} giờ)</p>
          </div>
        </div>
      </div>

      {/* Biểu đồ cột */}
      <div className="flex items-end justify-between gap-2 h-36 pt-6 px-1">
        {days.map((day) => {
          const heightPercent = Math.round((day.minutes / maxMinutes) * 100);
          return (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 group">
              <span className="text-[10px] font-semibold text-indigo-300 opacity-80 group-hover:opacity-100">
                {day.minutes > 0 ? `${day.minutes}p` : ''}
              </span>
              <div className="w-full bg-slate-800/70 rounded-t-lg h-24 flex items-end overflow-hidden p-0.5">
                <div
                  style={{ height: `${Math.max(heightPercent, day.minutes > 0 ? 12 : 4)}%` }}
                  className={`w-full rounded-t-md transition-all duration-500 ${
                    day.minutes > 0
                      ? 'bg-gradient-to-t from-indigo-600 to-purple-400 group-hover:brightness-110'
                      : 'bg-slate-700/40'
                  }`}
                />
              </div>
              <span className="text-[11px] text-slate-400 font-medium">{day.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}