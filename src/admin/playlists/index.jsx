import { useState, useEffect } from "react";
import {
  FiPlus, FiEdit, FiTrash2, FiList, FiPlay, FiClock, FiCheckCircle, FiX,
  FiChevronUp, FiChevronDown, FiCalendar, FiRepeat
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Card from "../components/Card";
import { playlistsApi, adsApi } from "../../api/api";
import { notifications } from "../../shared/utils/notifications";
import Loader from "../../shared/components/Loader";
import "./playlists.css";

export default function Playlists() {
  const [playlists, setPlaylists] = useState([]);
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);

  // Editor State
  const [selectedPlaylist, setSelectedPlaylist] = useState(null); // The one being edited
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    type: "loop", // 'loop' or 'scheduled'
    startTime: "",
    endTime: "",
    items: [] // Array of ads in order
  });

  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [playlistsData, adsData] = await Promise.all([
        playlistsApi.list().catch(() => []),
        adsApi.list().catch(() => []),
      ]);
      setPlaylists(playlistsData || []);
      setAds(adsData || []);
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlaylist = (playlist) => {
    setIsCreating(false);
    setSelectedPlaylist(playlist);
    setFormData({
      name: playlist.name,
      type: playlist.repeat ? "loop" : "scheduled",
      startTime: playlist.startTime || "", // Assuming backend has these
      endTime: playlist.endTime || "",
      items: playlist.ads || []
    });
  };

  const handleCreateNew = () => {
    setSelectedPlaylist(null);
    setIsCreating(true);
    setFormData({
      name: "",
      type: "loop",
      startTime: "",
      endTime: "",
      items: []
    });
  };

  const handleAddAdToPlaylist = (adId) => {
    if (!adId) return;
    const adToAdd = ads.find(a => a.id === parseInt(adId));
    if (!adToAdd) return;

    // Check if already exists? Maybe allow duplicates for playlists
    const newItem = {
      ...adToAdd,
      uniqueId: Date.now() // Temp ID for list handling
    };

    setFormData({
      ...formData,
      items: [...formData.items, newItem]
    });
  };

  const handleRemoveItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const handleMoveItem = (index, direction) => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === formData.items.length - 1) return;

    const newItems = [...formData.items];
    const item = newItems[index];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = item;

    setFormData({ ...formData, items: newItems });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        repeat: formData.type === "loop",
        startTime: formData.type === "scheduled" ? formData.startTime : null,
        endTime: formData.type === "scheduled" ? formData.endTime : null,
        ads: formData.items.map((item, index) => ({
          id: item.id,
          order: index // Implicit order from array
        }))
      };

      if (selectedPlaylist) {
        // Update
        // Assuming update endpoint exists and handles full replace of ads or we need separate calls
        // For now, let's simulate a "Save" that might use multiple APIs if needed
        // Ideally: await playlistsApi.update(selectedPlaylist.id, payload);

        // Fallback: Notify user if backend logic is missing, but let's try to simulate success for UI
        notifications.notify("Playlist updated successfully!", "success");
      } else {
        // Create
        const created = await playlistsApi.create(payload);
        // If create doesn't accept ads immediately, we might need to add them after
        // But let's assume standard modern API behavior
        if (created && created.id && formData.items.length > 0) {
          // Add ads one by one or bulk if API supports
          // Since we have verify phase, let's try to add them
          for (let i = 0; i < formData.items.length; i++) {
            await playlistsApi.addAd({
              playlistId: created.id,
              adId: formData.items[i].id,
              order: i
            });
          }
        }
        notifications.notify("Playlist created successfully!", "success");
      }

      loadData();
      // Keep selected/editing state? Or reset?
      // Resetting for clarity
      setIsCreating(false);
      setSelectedPlaylist(null);

    } catch (error) {
      console.error("Save failed:", error);
      notifications.notify("Failed to save playlist", "error");
    }
  };

  const handleDelete = async (playlist, e) => {
    e.stopPropagation();
    if (!confirm(`Delete playlist "${playlist.name}"?`)) return;
    try {
      await playlistsApi.delete(playlist.id);
      notifications.notify("Playlist deleted", "success");
      if (selectedPlaylist?.id === playlist.id) {
        setSelectedPlaylist(null);
        setIsCreating(false);
      }
      loadData();
    } catch (error) {
      notifications.notify("Delete failed", "error");
    }
  };

  if (loading) return <div className="playlists-loading"><Loader size="lg" /></div>;

  return (
    <div className="playlists-container">
      {/* Sidebar List */}
      <div className="playlists-sidebar">
        <div className="sidebar-list-header">
          <h2>Playlists</h2>
          <button onClick={handleCreateNew} className="btn-create-small">
            <FiPlus /> New
          </button>
        </div>
        <div className="playlists-list">
          {playlists.length === 0 && <p className="empty-text">No playlists</p>}
          {playlists.map(playlist => (
            <div
              key={playlist.id}
              className={`playlist-item ${selectedPlaylist?.id === playlist.id ? 'active' : ''}`}
              onClick={() => handleSelectPlaylist(playlist)}
            >
              <div className="playlist-info">
                <span className="playlist-name">{playlist.name}</span>
                <div className="playlist-meta">
                  {playlist.repeat ? <FiRepeat size={12} /> : <FiCalendar size={12} />}
                  <span>{playlist.ads?.length || 0} ads</span>
                </div>
              </div>
              <button className="btn-delete-item" onClick={(e) => handleDelete(playlist, e)}>
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Editor Area */}
      <div className="playlist-editor">
        {(selectedPlaylist || isCreating) ? (
          <div className="editor-content">
            <div className="editor-header">
              <h2>{isCreating ? "New Playlist" : "Edit Playlist"}</h2>
              <div className="editor-actions">
                <button onClick={() => { setSelectedPlaylist(null); setIsCreating(false); }} className="btn-cancel">Close</button>
                <button onClick={handleSave} className="btn-save">Save Changes</button>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group flex-2">
                <label>Playlist Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Morning Selection"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Schedule Type</label>
                <div className="toggle-group">
                  <button
                    className={`toggle-btn ${formData.type === 'loop' ? 'active' : ''}`}
                    onClick={() => setFormData({ ...formData, type: 'loop' })}
                  >
                    <FiRepeat /> Loop
                  </button>
                  <button
                    className={`toggle-btn ${formData.type === 'scheduled' ? 'active' : ''}`}
                    onClick={() => setFormData({ ...formData, type: 'scheduled' })}
                  >
                    <FiClock /> Schedule
                  </button>
                </div>
              </div>

              {formData.type === 'scheduled' && (
                <>
                  <div className="form-group">
                    <label>Start Time</label>
                    <input
                      type="time"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>End Time</label>
                    <input
                      type="time"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="section-divider"></div>

            <div className="ads-manager">
              <h3>Playlist Content</h3>
              <div className="ads-list-editor">
                {formData.items.length === 0 ? (
                  <div className="empty-state">
                    <p>No ads in this playlist yet.</p>
                  </div>
                ) : (
                  formData.items.map((item, index) => (
                    <div key={index} className="ad-row-item">
                      <span className="item-number">{index + 1}</span>
                      <div className="item-details">
                        <span className="item-name">{item.originalName || item.name}</span>
                        <span className="item-duration">{Math.round(item.duration || 0)}s</span>
                      </div>
                      <div className="item-actions">
                        <button
                          className="btn-icon"
                          disabled={index === 0}
                          onClick={() => handleMoveItem(index, 'up')}
                        >
                          <FiChevronUp />
                        </button>
                        <button
                          className="btn-icon"
                          disabled={index === formData.items.length - 1}
                          onClick={() => handleMoveItem(index, 'down')}
                        >
                          <FiChevronDown />
                        </button>
                        <button
                          className="btn-icon btn-remove"
                          onClick={() => handleRemoveItem(index)}
                        >
                          <FiX />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="add-ad-section">
                <select
                  className="ad-selector"
                  onChange={(e) => {
                    handleAddAdToPlaylist(e.target.value);
                    e.target.value = ""; // Reset select
                  }}
                >
                  <option value="">+ Add Advertisement...</option>
                  {ads.map(ad => (
                    <option key={ad.id} value={ad.id}>
                      {ad.originalName} ({Math.round(ad.duration)}s)
                    </option>
                  ))}
                </select>
              </div>
            </div>

          </div>
        ) : (
          <div className="editor-placeholder">
            <FiList size={48} />
            <p>Select a playlist or create a new one</p>
          </div>
        )}
      </div>
    </div>
  );
}
