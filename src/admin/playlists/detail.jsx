import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiTrash2, FiImage, FiVideo, FiArrowUp, FiArrowDown, FiPlus } from "react-icons/fi";
import Card from "../components/Card";
import { playlistsApi, adsApi } from "../../api/api";
import { notifications } from "../../shared/utils/notifications";
import Loader from "../../shared/components/Loader";
import "./playlists.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL && !import.meta.env.VITE_API_URL.includes("localhost"))
  ? import.meta.env.VITE_API_URL
  : `http://${window.location.hostname}:5000`;
export default function PlaylistDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [playlist, setPlaylist] = useState(null);
  const [availableAds, setAvailableAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [playlistData, adsData] = await Promise.all([
        playlistsApi.get(id),
        adsApi.list().catch(() => [])
      ]);
      setPlaylist(playlistData);
      setAvailableAds(adsData);
    } catch (error) {
      console.error("Failed to load data:", error);
      notifications.notify("Failed to load playlist data", "error");
      navigate("/admin/playlists");
    } finally {
      setLoading(false);
    }
  };

  const handleAddAd = async (ad) => {
    if (processing) return;
    setProcessing(true);

    // Optimistic update would be complex here due to 'order', so we'll wait for server
    const newOrder = playlist.ads ? playlist.ads.length : 0;

    try {
      await playlistsApi.addAd({
        playlistId: playlist.id,
        adId: ad.id,
        order: newOrder,
      });
      notifications.notify("Ad added to playlist", "success");

      // Reload to get fresh state with correct IDs/Associations
      const updated = await playlistsApi.get(id);
      setPlaylist(updated);
    } catch (error) {
      console.error("Failed to add ad:", error);
      notifications.notify(error.error || "Failed to add ad", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleRemoveAd = async (adId) => {
    if (!confirm("Remove this ad from playlist?")) return;
    setProcessing(true);

    try {
      await playlistsApi.removeAd({
        playlistId: playlist.id,
        adId,
      });
      notifications.notify("Ad removed", "success");

      // Reload is safest to ensure order gaps are handled if any (though backend should handle it)
      // For now, let's just reload.
      const updated = await playlistsApi.get(id);
      setPlaylist(updated);
    } catch (error) {
      console.error("Failed to remove ad:", error);
      notifications.notify(error.error || "Failed to remove ad", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleMove = async (index, direction) => {
    if (processing) return;
    if (direction === -1 && index === 0) return; // Can't move up first item
    if (direction === 1 && index === playlist.ads.length - 1) return; // Can't move down last item

    const newAds = [...playlist.ads];
    const targetIndex = index + direction;

    // Swap
    [newAds[index], newAds[targetIndex]] = [newAds[targetIndex], newAds[index]];

    // Optimistic UI Update
    setPlaylist(prev => ({ ...prev, ads: newAds }));
    setProcessing(true);

    try {
      // Prepare bulk update payload
      // We need to send { adId, order } for ALL items to ensure consistency
      const reorderPayload = newAds.map((ad, idx) => ({
        adId: ad.id,
        order: idx
      }));

      await playlistsApi.reorder({
        playlistId: playlist.id,
        items: reorderPayload
      });

      // Success - no notification needed for smooth feel
    } catch (error) {
      console.error("Failed to reorder:", error);
      notifications.notify("Failed to save new order", "error");
      // Revert on error
      loadData();
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="playlists-loading">
        <Loader size="lg" />
      </div>
    );
  }

  if (!playlist) return null;

  return (
    <div className="playlists fade-in">
      <div className="playlists-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button onClick={() => navigate("/admin/playlists")} className="playlists-back-btn" style={{ marginBottom: 0 }}>
            <FiArrowLeft />
          </button>
          <div>
            <h1 className="playlists-title">{playlist.name}</h1>
            <p className="playlists-subtitle">
              {playlist.ads?.length || 0} items • {playlist.repeat ? "Repeating" : "One-time"}
            </p>
          </div>
        </div>
      </div>

      <div className="playlist-editor">
        {/* LEFT COLUMN: Sequence */}
        <div className="playlist-sequence">
          <div className="playlist-sequence-header">
            <h3>Playback Sequence</h3>
            <span className="playlist-sequence-count">Total Duration: {playlist.ads?.reduce((acc, ad) => acc + (ad.duration || 0), 0)}s</span>
          </div>

          {!playlist.ads || playlist.ads.length === 0 ? (
            <Card>
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                <p>Playlist is empty.</p>
                <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Select items from the Media Library on the right to add them.</p>
              </div>
            </Card>
          ) : (
            playlist.ads.map((ad, index) => (
              <div key={`${ad.id}-${index}`} className="playlist-item slide-up" style={{ animationDelay: `${index * 0.05}s` }}>
                <div className="playlist-item-index">{index + 1}</div>

                <div className="playlist-item-media">
                  {ad.type === "image" ? (
                    <img src={`${API_BASE_URL}/uploads/images/${ad.filename}`} alt="preview" />
                  ) : (
                    <video src={`${API_BASE_URL}/uploads/videos/${ad.filename}`} muted />
                  )}
                </div>

                <div className="playlist-item-info">
                  <div className="playlist-item-title">{ad.originalName}</div>
                  <div className="playlist-item-meta">
                    <span className={`playlists-detail-item-type playlists-type-${ad.type}`}>
                      {ad.type === "image" ? <FiImage /> : <FiVideo />} {ad.type}
                    </span>
                    <span>{ad.duration}s</span>
                  </div>
                </div>

                <div className="playlist-item-actions">
                  <button
                    className="action-btn"
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0 || processing}
                    title="Move Up"
                  >
                    <FiArrowUp />
                  </button>
                  <button
                    className="action-btn"
                    onClick={() => handleMove(index, 1)}
                    disabled={index === playlist.ads.length - 1 || processing}
                    title="Move Down"
                  >
                    <FiArrowDown />
                  </button>
                  <div style={{ width: '1px', background: 'var(--color-border)', margin: '0 4px' }} />
                  <button
                    className="action-btn delete"
                    onClick={() => handleRemoveAd(ad.id)}
                    disabled={processing}
                    title="Delete"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* RIGHT COLUMN: Media Library */}
        <aside className="media-library">
          <div className="media-library-header">
            <div className="media-library-title">Media Library</div>
            <div className="media-library-subtitle">Click to add to playlist</div>
          </div>

          <div className="media-grid">
            {availableAds.map((ad) => (
              <div key={ad.id} className="media-card" onClick={() => handleAddAd(ad)}>
                <div className="media-card-preview">
                  {ad.type === "image" ? (
                    <img src={`${API_BASE_URL}/uploads/images/${ad.filename}`} alt="preview" loading="lazy" />
                  ) : (
                    <video src={`${API_BASE_URL}/uploads/videos/${ad.filename}`} muted />
                  )}
                </div>
                <div className="media-card-info">
                  <div className="media-card-title">{ad.originalName}</div>
                  <div className="media-card-type">{ad.type} • {ad.duration}s</div>
                </div>
                <div className="media-card-overlay">
                  <FiPlus className="add-icon" />
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
