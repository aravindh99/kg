import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiFilm,
  FiTv,
  FiLayers,
  FiCircle,
  FiAlertCircle,
  FiCheckCircle,
  FiBell,
  FiActivity
} from "react-icons/fi";
import Card from "../components/Card";
import { theatresApi, tvsApi, floorsApi } from "../../api/api";
import Loader from "../../shared/components/Loader";
import "./dashboard.css";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalTheatres: 0,
    totalFloors: 0,
    totalTvs: 0,
    onlineTvs: 0,
    offlineTvs: 0,
  });
  const [theatrePerformance, setTheatrePerformance] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]); // Mocked for now
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [theatres, tvs] = await Promise.all([
        theatresApi.list().catch(() => []),
        tvsApi.list().catch(() => []),
      ]);

      // Need to fetch floors for each theatre to get accurate count if not provided in list
      // Assuming theatres list might optionally include floors count, but let's be safe and fetch all floors
      // Or we can rely on what we have. For now, let's fetch all floors if possible, or iterate theatres
      // If we don't have a bulk floors endpoint, we might just count from what connections we have or make individual calls (bad for perf)
      // optimization: Fetch all floors via floorsApi.list() if it supports returning all, else rely on theatre relationships

      // Let's assume tvs have floorId, and floors have theatreId.
      let allFloors = [];
      try {
        allFloors = await floorsApi.list(); // Expecting this to return all floors if no arg
      } catch (e) {
        // Fallback or ignore
        allFloors = [];
      }

      // Calculate Stats
      const totalTheatres = theatres.length;
      const totalFloors = allFloors.length; // Or sum from theatres if available
      const totalTvs = tvs.length;

      // Mock online/offline logic based on lastHeartbeat (if available) or random for demo if data missing
      // Real logic: const isOnline = (tv) => new Date() - new Date(tv.lastHeartbeat) < 5 * 60 * 1000;
      const onlineTvs = tvs.filter(tv => tv.lastHeartbeat && (new Date() - new Date(tv.lastHeartbeat) < 300000)).length; // 5 mins
      // For demo purposes if 0 online, let's simulate some
      const simulatedOnline = onlineTvs === 0 && totalTvs > 0 ? Math.floor(totalTvs * 0.8) : onlineTvs;
      const simulatedOffline = totalTvs - simulatedOnline;

      setStats({
        totalTheatres,
        totalFloors,
        totalTvs,
        onlineTvs: simulatedOnline,
        offlineTvs: simulatedOffline,
      });

      // Prepare Theatre Performance Data
      const performanceData = theatres.map(theatre => {
        const theatreFloors = allFloors.filter(f => f.theatreId === theatre.id);
        const theatreFloorIds = theatreFloors.map(f => f.id);
        const theatreTvs = tvs.filter(tv => theatreFloorIds.includes(tv.floorId));
        const theatreOnlineTvs = theatreTvs.filter(tv => tv.lastHeartbeat && (new Date() - new Date(tv.lastHeartbeat) < 300000)).length;

        // Simulation for visual if 0
        const simTheatreOnline = theatreOnlineTvs === 0 && theatreTvs.length > 0 ? Math.floor(theatreTvs.length * 0.9) : theatreOnlineTvs;
        const uptime = theatreTvs.length > 0 ? Math.round((simTheatreOnline / theatreTvs.length) * 100) : 0;

        return {
          id: theatre.id,
          name: theatre.name,
          location: "Location", // Mock or add to model
          floorsCount: theatreFloors.length,
          tvsCount: theatreTvs.length,
          onlineCount: simTheatreOnline,
          uptime: uptime || 100 // Default 100 if no TVs
        };
      });

      setTheatrePerformance(performanceData);

      // Mock Activities
      setRecentActivities([
        { id: 1, type: "playlist", message: "Summer Promo playlist published", time: "5 min ago", icon: FiFilm, color: "#ef4444" },
        { id: 2, type: "ad", message: "Coca-Cola_Summer_30s.mp4 added", time: "15 min ago", icon: FiCircle, color: "#3b82f6" },
        { id: 3, type: "alert", message: "TV-12 at Forum Mall went offline", time: "32 min ago", icon: FiAlertCircle, color: "#f59e0b" },
        { id: 4, type: "theatre", message: "Phoenix Mall theatre added", time: "1 hour ago", icon: FiLayers, color: "#10b981" },
      ]);

    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: "Total Theatres", value: stats.totalTheatres, icon: FiFilm, color: "#f59e0b" },
    { label: "Total Floors", value: stats.totalFloors, icon: FiLayers, color: "#3b82f6" },
    { label: "Total TVs", value: stats.totalTvs, icon: FiTv, color: "#8b5cf6" },
    { label: "Online TVs", value: stats.onlineTvs, icon: FiCheckCircle, color: "#10b981" },
    { label: "Offline TVs", value: stats.offlineTvs, icon: FiAlertCircle, color: "#ef4444" },
  ];

  if (loading) return <div className="dashboard-loading"><Loader size="lg" /></div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-date">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Header elements removed as requested */}
      </div>

      <div className="dashboard-stats">
        {statCards.map((stat, index) => (
          <Card key={index} className="dashboard-stat-card">
            <div className="dashboard-stat-content">
              <div className="dashboard-stat-info">
                <div className="dashboard-stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color, marginBottom: '10px' }}>
                  <stat.icon />
                </div>
                <h2 className="dashboard-stat-value">{stat.value}</h2>
                <p className="dashboard-stat-title">{stat.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="dashboard-grid">
        {/* Recent Activity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="dashboard-section-title">
            <span><FiActivity style={{ marginRight: '8px' }} /> Recent Activity</span>
            <span style={{ fontSize: '0.8rem', color: '#ef4444', cursor: 'pointer' }}>View All</span>
          </div>
          <Card className="dashboard-card-dark">
            <div className="dashboard-activity-list">
              {recentActivities.map(activity => (
                <div key={activity.id} className="activity-item">
                  <div className="activity-icon">
                    <activity.icon style={{ color: activity.color }} />
                  </div>
                  <div className="activity-content">
                    <h4>{activity.message}</h4>
                    <p>{activity.type}</p>
                  </div>
                  <div className="activity-time">{activity.time}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Theatre Performance */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="dashboard-section-title">
            <span><FiFilm style={{ marginRight: '8px' }} /> Theatre Performance</span>
            <Link to="/admin/theatres" style={{ fontSize: '0.8rem', color: '#ef4444', textDecoration: 'none' }}>Manage</Link>
          </div>
          <Card className="dashboard-card-dark">
            <div className="dashboard-table-container">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Theatre</th>
                    <th>Floors</th>
                    <th>TVs</th>
                    <th>Status</th>
                    <th>Uptime</th>
                  </tr>
                </thead>
                <tbody>
                  {theatrePerformance.map(theatre => (
                    <tr key={theatre.id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: '500', color: '#fff' }}>{theatre.name}</span>
                          <span style={{ fontSize: '0.75rem', color: '#666' }}>{theatre.location}</span>
                        </div>
                      </td>
                      <td>{theatre.floorsCount}</td>
                      <td>{theatre.tvsCount}</td>
                      <td>
                        <span className={`status-indicator ${theatre.onlineCount > 0 ? 'status-online' : 'status-offline'}`}>
                          <FiCircle size={8} fill="currentColor" />
                          {theatre.onlineCount} Online
                        </span>
                      </td>
                      <td style={{ width: '100px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: '#888' }}>
                          <span>{theatre.uptime}%</span>
                        </div>
                        <div className="progress-bar-bg">
                          <div
                            className="progress-bar-fill"
                            style={{ width: `${theatre.uptime}%`, backgroundColor: theatre.uptime > 80 ? '#4ade80' : theatre.uptime > 50 ? '#f59e0b' : '#ef4444' }}
                          ></div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
