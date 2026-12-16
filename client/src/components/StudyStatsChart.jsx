import { BarChart3 } from 'lucide-react';

export default function StudyStatsChart({ stats, darkMode = false }) {
  const days = stats?.last7Days || [];
  const maxMinutes = Math.max(...days.map(d => d.minutes), 60);
  const totalHours = ((stats?.totalMinutes || 0) / 60).toFixed(1);

  return (
    <div
      className={`border rounded-2xl p-5 transition-colors duration-300 ${
        darkMode
          ? 'bg-slate-900/80 border-white/10'
          : 'bg-white border-slate-200/90 shadow-xs'
      }`}
    >
      <div
        className={`flex justify-between items-center mb-4 pb-3 border-b ${
          darkMode ? 'border-white/10' : 'border-slate-100'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600">
            <BarChart3 size={20} />
          </div>
          <div>
            <h2 className={`font-bold text-base ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Tiến độ 7 ngày qua
            </h2>
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Tổng tích lũy:{' '}
              <b className={darkMode ? 'text-emerald-400' : 'text-emerald-600'}>
                {stats?.totalMinutes || 0} phút
              </b>{' '}
              ({totalHours} giờ)
            </p>
          </div>
        </div>
      </div>

      {/* Biểu đồ cột */}
      <div className="flex items-end justify-between gap-2 h-36 pt-6 px-1">
        {days.map((day) => {
          const heightPercent = Math.round((day.minutes / maxMinutes) * 100);
          return (
            <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 group">
              <span
                className={`text-[10px] font-semibold opacity-85 group-hover:opacity-100 ${
                  darkMode ? 'text-indigo-300' : 'text-indigo-600'
                }`}
              >
                {day.minutes > 0 ? `${day.minutes}p` : ''}
              </span>
              <div
                className={`w-full rounded-t-lg h-24 flex items-end overflow-hidden p-0.5 ${
                  darkMode ? 'bg-slate-800/70' : 'bg-slate-100'
                }`}
              >
                <div
                  style={{ height: `${Math.max(heightPercent, day.minutes > 0 ? 12 : 4)}%` }}
                  className={`w-full rounded-t-md transition-all duration-500 ${
                    day.minutes > 0
                      ? 'bg-gradient-to-t from-indigo-600 to-violet-500 group-hover:brightness-110'
                      : darkMode
                      ? 'bg-slate-700/40'
                      : 'bg-slate-200/80'
                  }`}
                />
              </div>
              <span
                className={`text-[11px] font-medium ${
                  darkMode ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {day.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}