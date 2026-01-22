import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AdminRoutes from "./admin/admin.routes";
import TvRoutes from "./tv/tv.routes";
import NotificationContainer from "./shared/components/Notification";
import "./shared/theme/theme.css";
import "./styles/animations.css";
import "./styles/tv.css";

export default function App() {
  return (
    <BrowserRouter>
      <NotificationContainer />
      <Routes>
        <Route path="/admin/*" element={<AdminRoutes />} />
        <Route path="/tv/*" element={<TvRoutes />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
