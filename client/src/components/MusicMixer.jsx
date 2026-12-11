import { useState, useRef, useEffect } from 'react';
import { Volume2, Music } from 'lucide-react';
import { SOUNDS } from '../data/storeItems';

export default function MusicMixer({ unlockedSounds = ['rain', 'lofi', 'fire'] }) {
  const availableSounds = SOUNDS.filter(s => unlockedSounds.includes(s.id));
  const [volumes, setVolumes] = useState({});
  const audioRefs = useRef({});

  useEffect(() => {
    // Khởi tạo đối tượng Audio cho các âm thanh đã mở khóa
    availableSounds.forEach(sound => {
      if (!audioRefs.current[sound.id]) {
        const audio = new Audio(sound.url);
        audio.loop = true;
        audioRefs.current[sound.id] = audio;
      }
    });

    return () => {
      Object.values(audioRefs.current).forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
      });
    };
  }, [unlockedSounds]);

  const handleVolumeChange = (id, value) => {
    const numVal = parseFloat(value);
    setVolumes(prev => ({ ...prev, [id]: numVal }));

    const targetAudio = audioRefs.current[id];
    if (!targetAudio) return;

    if (numVal > 0) {
      targetAudio.volume = numVal;
      if (targetAudio.paused) targetAudio.play().catch(() => {});
    } else {
      targetAudio.pause();
    }
  };

  return (
    <div className="bg-slate-900/70 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex flex-wrap items-center gap-5">
      {availableSounds.map(sound => (
        <div key={sound.id} className="flex items-center gap-2">
          <Music size={15} className="text-indigo-400" />
          <span className="text-sm font-medium text-slate-200">{sound.name}</span>
          <Volume2 size={14} className="text-slate-400 ml-1" />
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volumes[sound.id] || 0}
            onChange={(e) => handleVolumeChange(sound.id, e.target.value)}
            className="w-20 accent-indigo-500 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
          />
        </div>
      ))}
    </div>
  );
}