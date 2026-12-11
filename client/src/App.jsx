import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Auth from './pages/Auth';
import Lobby from './pages/Lobby';
import StudyRoom from './pages/StudyRoom';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Auth />} />
        <Route path="/lobby" element={<Lobby />} />
        <Route path="/room/:roomCode" element={<StudyRoom />} />
      </Routes>
    </BrowserRouter>
  );
}