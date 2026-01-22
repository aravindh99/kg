import { useState, useEffect } from "react";
import { FiMenu, FiBell, FiUser } from "react-icons/fi";
import { notifications } from "../../shared/utils/notifications";
import "./Header.css";

export default function Header({ onMenuClick }) {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const unsubscribe = notifications.subscribe((notifs) => {
      setUnreadCount(notifs.filter(n => !n.read).length);
    });
    return unsubscribe;
  }, []);

  return (
    <header className="header">
      <button className="header-menu-btn" onClick={onMenuClick}>
        <FiMenu />
      </button>
      <div className="header-content">
        <div className="header-search">
          <input
            type="text"
            placeholder="Search..."
            className="header-search-input"
          />
        </div>
        <div className="header-actions">
          <button className="header-action-btn" title="Notifications">
            <FiBell />
            {unreadCount > 0 && (
              <span className="header-badge">{unreadCount}</span>
            )}
          </button>
          <button className="header-action-btn" title="Profile">
            <FiUser />
          </button>
        </div>
      </div>
    </header>
  );
}
