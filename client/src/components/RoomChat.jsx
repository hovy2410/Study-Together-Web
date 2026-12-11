import { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare } from 'lucide-react';

export default function RoomChat({ socket, roomCode, username }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
    };

    socket.on('receive-message', handleReceiveMessage);
    return () => {
      socket.off('receive-message', handleReceiveMessage);
    };
  }, [socket]);

  // Tự động cuộn xuống cuối khung chat mỗi khi có tin nhắn mới
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;

    socket.emit('send-message', {
      roomCode,
      username: username || 'Khách',
      text: input.trim()
    });
    setInput('');
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-md border border-white/10 p-5 rounded-2xl w-full lg:w-80 flex flex-col h-[420px]">
      <div className="flex items-center gap-2 mb-3 text-slate-200 font-bold text-lg">
        <MessageSquare size={18} className="text-indigo-400" />
        <h3>Thảo luận nhóm</h3>
      </div>

      {/* Danh sách tin nhắn */}
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 mb-3">
        {messages.length === 0 && (
          <p className="text-xs text-slate-500 text-center my-auto pt-16">
            Chưa có tin nhắn nào. Gửi lời chào tới mọi người nhé!
          </p>
        )}

        {messages.map((msg) => {
          if (msg.system) {
            return (
              <div key={msg.id} className="text-center text-xs text-slate-400 italic py-1">
                {msg.text}
              </div>
            );
          }

          const isMe = msg.senderId === socket?.id;
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <span className="text-[11px] text-slate-400 mb-0.5 px-1">
                {isMe ? 'Bạn' : msg.username} • {msg.time}
              </span>
              <div
                className={`px-3 py-2 rounded-2xl text-sm max-w-[85%] break-words ${
                  isMe
                    ? 'bg-indigo-600 text-white rounded-br-sm'
                    : 'bg-slate-800/90 text-slate-200 rounded-bl-sm border border-white/5'
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Ô nhập tin nhắn */}
      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          type="text"
          placeholder="Nhắn tin cho cả phòng..."
          className="flex-1 bg-slate-950/60 border border-slate-700 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 p-2 rounded-lg transition">
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}