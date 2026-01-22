import { Routes, Route } from "react-router-dom";
import Activate from "./activate/activate.jsx";
import Player from "./player/player.jsx";

export default function TvRoutes() {
  return (
    <Routes>
      <Route path="activate" element={<Activate />} />
      <Route path="player" element={<Player />} />
      <Route path="*" element={<Activate />} />
    </Routes>
  );
}
