import { Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import { auth } from "./auth/auth";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Login from "./login/login.jsx";
import Dashboard from "./dashboard/dashboard.jsx";
import Theatres from "./theatres";
import Floors from "./floors";
import Ads from "./ads";
import Playlists from "./playlists";
import PlaylistDetail from "./playlists/detail";
import Assign from "./assign";
import Analytics from "./analytics";
import Monitor from "./monitor";
import "../styles/layout.css";

function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="admin-layout">
      <Sidebar className={sidebarOpen ? "open" : ""} />
      <div className="admin-content">
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  if (!auth.isAuthenticated()) {
    return <Navigate to="/admin/login" replace />;
  }
  return <AdminLayout>{children}</AdminLayout>;
}

export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route
        path="dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="theatres"
        element={
          <ProtectedRoute>
            <Theatres />
          </ProtectedRoute>
        }
      />
      <Route
        path="floors"
        element={
          <ProtectedRoute>
            <Floors />
          </ProtectedRoute>
        }
      />
      <Route
        path="ads"
        element={
          <ProtectedRoute>
            <Ads />
          </ProtectedRoute>
        }
      />
      <Route
        path="playlists"
        element={
          <ProtectedRoute>
            <Playlists />
          </ProtectedRoute>
        }
      />
      <Route
        path="playlists/:id"
        element={
          <ProtectedRoute>
            <PlaylistDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="assign"
        element={
          <ProtectedRoute>
            <Assign />
          </ProtectedRoute>
        }
      />
      <Route
        path="analytics"
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        }
      />
      <Route
        path="monitor"
        element={
          <ProtectedRoute>
            <Monitor />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  );
}
