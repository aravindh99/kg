import { useState, useEffect } from "react";
import { FiX, FiCheckCircle, FiAlertCircle, FiInfo, FiAlertTriangle } from "react-icons/fi";
import { notifications } from "../utils/notifications";
import "./Notification.css";

export default function NotificationContainer() {
    const [notifs, setNotifs] = useState([]);

    useEffect(() => {
        const unsubscribe = notifications.subscribe(setNotifs);
        return unsubscribe;
    }, []);

    const getIcon = (type) => {
        switch (type) {
            case "success":
                return <FiCheckCircle />;
            case "error":
                return <FiAlertCircle />;
            case "warning":
                return <FiAlertTriangle />;
            default:
                return <FiInfo />;
        }
    };

    if (notifs.length === 0) return null;

    return (
        <div className="notification-container">
            {notifs.map((notif) => (
                <div
                    key={notif.id}
                    className={`notification notification-${notif.type}`}
                >
                    <div className="notification-icon">{getIcon(notif.type)}</div>
                    <div className="notification-content">
                        <p className="notification-message">{notif.message}</p>
                    </div>
                    <button
                        className="notification-close"
                        onClick={() => notifications.remove(notif.id)}
                    >
                        <FiX />
                    </button>
                </div>
            ))}
        </div>
    );
}
