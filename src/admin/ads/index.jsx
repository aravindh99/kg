import { useState, useEffect } from "react";
import { FiPlus, FiTrash2, FiImage, FiVideo, FiUpload } from "react-icons/fi";
import Card from "../components/Card";
import { adsApi } from "../../api/api";
import { notifications } from "../../shared/utils/notifications";
import Loader from "../../shared/components/Loader";
import "./ads.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL && !import.meta.env.VITE_API_URL.includes("localhost"))
  ? import.meta.env.VITE_API_URL
  : `http://${window.location.hostname}:5000`;

export default function Ads() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [file, setFile] = useState(null);
  const [duration, setDuration] = useState(5);

  useEffect(() => {
    loadAds();
  }, []);

  const loadAds = async () => {
    try {
      const data = await adsApi.list();
      setAds(data || []);
    } catch (error) {
      console.error("Failed to load ads:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (file.type.startsWith("image/")) {
        formData.append("duration", duration);
      }

      await adsApi.upload(formData);
      notifications.notify("Ad uploaded successfully!", "success");
      setShowUpload(false);
      setFile(null);
      setDuration(5);
      loadAds();
    } catch (error) {
      console.error("Failed to upload ad:", error);
      notifications.notify(
        error.error || "Failed to upload ad",
        "error"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this ad?")) return;
    try {
      await adsApi.remove(id);
      notifications.notify("Ad deleted successfully!", "success");
      loadAds();
    } catch (error) {
      console.error("Failed to delete ad:", error);
      notifications.notify(
        error.error || "Failed to delete ad",
        "error"
      );
    }
  };

  if (loading) {
    return (
      <div className="ads-loading">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="ads">
      <div className="ads-header">
        <button onClick={() => setShowUpload(true)} className="ads-upload-btn">
          <FiPlus />
          Upload Ad
        </button>
      </div>

      {showUpload && (
        <div className="ads-modal-overlay" onClick={() => setShowUpload(false)}>
          <div className="ads-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="ads-modal-title">Upload New Ad</h2>
            <form onSubmit={handleUpload} className="ads-form">
              <div className="ads-form-group">
                <label className="ads-upload-label">
                  <FiUpload />
                  {file ? file.name : "Choose file"}
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleFileChange}
                    className="ads-file-input"
                    required
                  />
                </label>
              </div>
              {file && file.type.startsWith("image/") && (
                <div className="ads-form-group">
                  <label>Duration (seconds)</label>
                  <input
                    type="number"
                    min="1"
                    value={duration}
                    onChange={(e) => setDuration(parseInt(e.target.value))}
                    required
                  />
                </div>
              )}
              <div className="ads-form-actions">
                <button type="button" onClick={() => setShowUpload(false)}>
                  Cancel
                </button>
                <button type="submit" disabled={uploading}>
                  {uploading ? "Uploading..." : "Upload"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="ads-grid">
        {ads.length === 0 ? (
          <Card className="ads-empty">
            <div className="ads-empty-content">
              <FiImage className="ads-empty-icon" />
              <p>No ads found</p>
            </div>
          </Card>
        ) : (
          ads.map((ad) => (
            <Card key={ad.id} className="ads-card">
              <div className="ads-card-media">
                {ad.type === "image" ? (
                  <img
                    src={`${API_BASE_URL}/uploads/images/${ad.filename}`}
                    alt={ad.originalName}
                  />
                ) : (
                  <video
                    src={`${API_BASE_URL}/uploads/videos/${ad.filename}`}
                    muted
                  />
                )}
                <div className="ads-card-overlay">
                  <button
                    onClick={() => handleDelete(ad.id)}
                    className="ads-delete-btn"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
              <div className="ads-card-info">
                <div className="ads-card-type">
                  {ad.type === "image" ? <FiImage /> : <FiVideo />}
                  <span>{ad.type}</span>
                </div>
                <p className="ads-card-name">{ad.originalName}</p>
                {ad.duration && (
                  <p className="ads-card-duration">{ad.duration}s</p>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
