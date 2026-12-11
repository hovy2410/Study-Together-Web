import { useState, useEffect } from 'react';
import { Plus, CheckCircle2, Circle, Trash2 } from 'lucide-react';

export default function TodoList() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('study_tasks');
    return saved ? JSON.parse(saved) : [{ id: 1, text: 'Hoàn thành kiểm thử Tuần 1', done: false }];
  });
  const [input, setInput] = useState('');

  useEffect(() => {
    localStorage.setItem('study_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: input, done: false }]);
    setInput('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-md border border-white/10 p-5 rounded-2xl w-full lg:w-80 flex flex-col h-[420px]">
      <h3 className="font-bold text-lg mb-3 text-slate-200">Mục tiêu phiên học</h3>
      
      <form onSubmit={addTask} className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Thêm việc cần làm..."
          className="flex-1 bg-slate-950/60 border border-slate-700 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 p-2 rounded-lg">
          <Plus size={18} />
        </button>
      </form>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {tasks.map(task => (
          <div key={task.id} className="flex items-center justify-between bg-slate-950/40 p-2.5 rounded-xl border border-white/5 group">
            <button onClick={() => toggleTask(task.id)} className="flex items-center gap-2.5 text-left flex-1">
              {task.done ? <CheckCircle2 size={18} className="text-emerald-400 shrink-0" /> : <Circle size={18} className="text-slate-500 shrink-0" />}
              <span className={`text-sm ${task.done ? 'line-through text-slate-500' : 'text-slate-200'}`}>{task.text}</span>
            </button>
            <button onClick={() => deleteTask(task.id)} className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition">
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}