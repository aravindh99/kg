import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  FiLayout,
  FiFilm,
  FiLayers,
  FiImage,
  FiList,
  FiTv,
  FiLogOut
} from "react-icons/fi";
import { auth } from "../auth/auth";
import "./Sidebar.css";

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    auth.logout();
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const closeSidebar = () => {
    setIsOpen(false);
  };

  const navItems = [
    { path: "/admin/dashboard", icon: FiLayout, label: "Dashboard" },
    { path: "/admin/theatres", icon: FiFilm, label: "Theatres" },
    { path: "/admin/floors", icon: FiLayers, label: "Floors" },
    { path: "/admin/ads", icon: FiImage, label: "Ads" },
    { path: "/admin/playlists", icon: FiList, label: "Playlists" },
    { path: "/admin/assign", icon: FiTv, label: "TV Management" }, // Renamed and Icon changed
  ];

  return (
    <>
      <button
        className={`sidebar-toggle ${isOpen ? "open" : ""}`}
        onClick={toggleSidebar}
        aria-label="Toggle Menu"
      >
        <div className="hamburger-line"></div>
        <div className="hamburger-line"></div>
        <div className="hamburger-line"></div>
      </button>

      {isOpen && <div className="sidebar-backdrop" onClick={closeSidebar}></div>}

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <h2 className="sidebar-logo">KG Cinemas</h2>
        </div>
        <nav className="sidebar-nav">
          {navItems.filter(item => item.label !== "Floors").map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `sidebar-nav-item ${isActive ? "active" : ""}`
                }
              >
                <Icon className="sidebar-nav-icon" />
                <span className="sidebar-nav-label">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <button onClick={handleLogout} className="sidebar-logout">
            <FiLogOut className="sidebar-nav-icon" />
            <span className="sidebar-nav-label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
