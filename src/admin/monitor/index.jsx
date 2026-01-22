import { useEffect, useState } from "react";
import { FiTv, FiWifi, FiWifiOff, FiRefreshCw } from "react-icons/fi";
import Card from "../components/Card";
import { tvsApi } from "../../api/api";
import Loader from "../../shared/components/Loader";
import "./monitor.css";

export default function Monitor() {
  const [tvs, setTvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    loadTvs();
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        loadTvs();
      }, 10000); // Refresh every 10 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const loadTvs = async () => {
    try {
      const data = await tvsApi.list();
      setTvs(data || []);
    } catch (error) {
      console.error("Failed to load TVs:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTvStatus = (tv) => {
    if (!tv.lastHeartbeat) return { status: "offline", label: "Offline", color: "var(--color-error)" };
    
    const lastHeartbeat = new Date(tv.lastHeartbeat);
    const now = new Date();
    const diffMinutes = (now - lastHeartbeat) / (1000 * 60);
    
    if (diffMinutes < 2) {
      return { status: "online", label: "Online", color: "var(--color-success)" };
    } else if (diffMinutes < 5) {
      return { status: "warning", label: "Warning", color: "var(--color-warning)" };
    } else {
      return { status: "offline", label: "Offline", color: "var(--color-error)" };
    }
  };

  const formatLastSeen = (lastHeartbeat) => {
    if (!lastHeartbeat) return "Never";
    
    const last = new Date(lastHeartbeat);
    const now = new Date();
    const diffMinutes = Math.floor((now - last) / (1000 * 60));
    
    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  if (loading) {
    return (
      <div className="monitor-loading">
        <Loader size="lg" />
      </div>
    );
  }

  const onlineCount = tvs.filter(tv => getTvStatus(tv).status === "online").length;
  const offlineCount = tvs.filter(tv => getTvStatus(tv).status === "offline").length;
  const warningCount = tvs.filter(tv => getTvStatus(tv).status === "warning").length;

  return (
    <div className="monitor">
      <div className="monitor-header">
        <div>
          <h1 className="monitor-title">TV Monitoring</h1>
          <p className="monitor-subtitle">Real-time TV status and connectivity</p>
        </div>
        <div className="monitor-controls">
          <label className="monitor-refresh-toggle">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            Auto-refresh
          </label>
          <button onClick={loadTvs} className="monitor-refresh-btn">
            <FiRefreshCw />
            Refresh
          </button>
        </div>
      </div>

      <div className="monitor-stats">
        <Card className="monitor-stat-card monitor-stat-online">
          <div className="monitor-stat-content">
            <FiWifi className="monitor-stat-icon" />
            <div>
              <div className="monitor-stat-value">{onlineCount}</div>
              <div className="monitor-stat-label">Online</div>
            </div>
          </div>
        </Card>

        <Card className="monitor-stat-card monitor-stat-warning">
          <div className="monitor-stat-content">
            <FiWifi className="monitor-stat-icon" />
            <div>
              <div className="monitor-stat-value">{warningCount}</div>
              <div className="monitor-stat-label">Warning</div>
            </div>
          </div>
        </Card>

        <Card className="monitor-stat-card monitor-stat-offline">
          <div className="monitor-stat-content">
            <FiWifiOff className="monitor-stat-icon" />
            <div>
              <div className="monitor-stat-value">{offlineCount}</div>
              <div className="monitor-stat-label">Offline</div>
            </div>
          </div>
        </Card>
      </div>

      <Card title={`All TVs (${tvs.length})`} className="monitor-list-card">
        <div className="monitor-list">
          {tvs.length === 0 ? (
            <div className="monitor-empty">
              <FiTv className="monitor-empty-icon" />
              <p>No TVs found</p>
            </div>
          ) : (
            tvs.map((tv) => {
              const status = getTvStatus(tv);
              return (
                <div key={tv.id} className="monitor-item">
                  <div className="monitor-item-main">
                    <div className="monitor-item-info">
                      <h3 className="monitor-item-name">{tv.tvCode}</h3>
                      <p className="monitor-item-floor">
                        {tv.floor?.name || "Unknown Floor"}
                      </p>
                    </div>
                    <div className="monitor-item-status">
                      <div
                        className="monitor-status-badge"
                        style={{ backgroundColor: `${status.color}20`, color: status.color }}
                      >
                        {status.status === "online" && <FiWifi />}
                        {status.status === "warning" && <FiWifi />}
                        {status.status === "offline" && <FiWifiOff />}
                        <span>{status.label}</span>
                      </div>
                    </div>
                  </div>
                  <div className="monitor-item-meta">
                    <span>Last seen: {formatLastSeen(tv.lastHeartbeat)}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}
