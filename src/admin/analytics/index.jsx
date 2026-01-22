import { useEffect, useState } from "react";
import { FiTrendingUp, FiTv, FiImage, FiList, FiFilm } from "react-icons/fi";
import Card from "../components/Card";
import { theatresApi, tvsApi, adsApi, playlistsApi } from "../../api/api";
import Loader from "../../shared/components/Loader";
import "./analytics.css";

export default function Analytics() {
    const [stats, setStats] = useState({
        theatres: 0,
        tvs: 0,
        ads: 0,
        playlists: 0,
        activeTvs: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAnalytics();
    }, []);

    const loadAnalytics = async () => {
        try {
            const [theatres, tvs, ads, playlists] = await Promise.all([
                theatresApi.list().catch(() => []),
                tvsApi.list().catch(() => []),
                adsApi.list().catch(() => []),
                playlistsApi.list().catch(() => []),
            ]);

            const activeTvs = tvs.filter((tv) => {
                if (!tv.lastHeartbeat) return false;
                const lastHeartbeat = new Date(tv.lastHeartbeat);
                const now = new Date();
                const diffMinutes = (now - lastHeartbeat) / (1000 * 60);
                return diffMinutes < 5; // Active if heartbeat within last 5 minutes
            }).length;

            setStats({
                theatres: theatres.length || 0,
                tvs: tvs.length || 0,
                ads: ads.length || 0,
                playlists: playlists.length || 0,
                activeTvs,
            });
        } catch (error) {
            console.error("Failed to load analytics:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="analytics-loading">
                <Loader size="lg" />
            </div>
        );
    }

    const activePercentage = stats.tvs > 0
        ? Math.round((stats.activeTvs / stats.tvs) * 100)
        : 0;

    return (
        <div className="analytics">
            <div className="analytics-header">
                <h1 className="analytics-title">Analytics</h1>
                <p className="analytics-subtitle">System overview and statistics</p>
            </div>

            <div className="analytics-grid">
                <Card className="analytics-card">
                    <div className="analytics-card-header">
                        <FiFilm className="analytics-card-icon" />
                        <h3>Total Theatres</h3>
                    </div>
                    <div className="analytics-card-value">{stats.theatres}</div>
                </Card>

                <Card className="analytics-card">
                    <div className="analytics-card-header">
                        <FiTv className="analytics-card-icon" />
                        <h3>Total TVs</h3>
                    </div>
                    <div className="analytics-card-value">{stats.tvs}</div>
                    <div className="analytics-card-subvalue">
                        {stats.activeTvs} active ({activePercentage}%)
                    </div>
                </Card>

                <Card className="analytics-card">
                    <div className="analytics-card-header">
                        <FiImage className="analytics-card-icon" />
                        <h3>Total Ads</h3>
                    </div>
                    <div className="analytics-card-value">{stats.ads}</div>
                </Card>

                <Card className="analytics-card">
                    <div className="analytics-card-header">
                        <FiList className="analytics-card-icon" />
                        <h3>Total Playlists</h3>
                    </div>
                    <div className="analytics-card-value">{stats.playlists}</div>
                </Card>
            </div>

            <Card title="System Health" className="analytics-health-card">
                <div className="analytics-health">
                    <div className="analytics-health-item">
                        <span className="analytics-health-label">TV Connectivity</span>
                        <div className="analytics-health-bar">
                            <div
                                className="analytics-health-fill"
                                style={{ width: `${activePercentage}%` }}
                            />
                        </div>
                        <span className="analytics-health-value">{activePercentage}%</span>
                    </div>
                </div>
            </Card>
        </div>
    );
}
