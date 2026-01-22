import { useState } from "react";
import { FiTv, FiArrowRight } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { tvsApi } from "../../api/api";
import "./activate.css";

export default function Activate() {
  const [formData, setFormData] = useState({
    theatreCode: "",
    floorName: "",
    tvCode: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await tvsApi.activate(formData);
      localStorage.setItem("kg_cinemas_tv_code", formData.tvCode);
      localStorage.setItem("kg_cinemas_tv_id", response.tvId);
      navigate("/tv/player");
    } catch (err) {
      setError(err.message || "Activation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="activate-split-container">
      <div className="activate-left-panel">
        <div className="activate-brand">
          <FiTv className="brand-icon" />
          <h1>Cine Ad</h1>
        </div>
        <div className="activate-hero-text">
          <h2>Seamless Digital Signage</h2>
          <p>Connect your display to the centralized network instantly.</p>
        </div>
      </div>

      <div className="activate-right-panel">
        <div className="activate-form-card">
          <div className="activate-header">
            <h1 className="activate-title">TV Activation</h1>
            <p className="activate-subtitle">Enter your details to activate this screen</p>
          </div>

          <form onSubmit={handleSubmit} className="activate-form">
            {error && <div className="activate-error">{error}</div>}

            <div className="activate-input-group">
              <label className="activate-label">Theatre Code</label>
              <input
                type="text"
                value={formData.theatreCode}
                onChange={(e) => handleChange("theatreCode", e.target.value)}
                className="activate-input"
                placeholder="Enter theatre code"
                required
              />
            </div>

            <div className="activate-input-group">
              <label className="activate-label">Floor Name</label>
              <input
                type="text"
                value={formData.floorName}
                onChange={(e) => handleChange("floorName", e.target.value)}
                className="activate-input"
                placeholder="Enter floor name"
                required
              />
            </div>

            <div className="activate-input-group">
              <label className="activate-label">TV Code</label>
              <input
                type="text"
                value={formData.tvCode}
                onChange={(e) => handleChange("tvCode", e.target.value)}
                className="activate-input"
                placeholder="Enter TV code"
                required
                maxLength={20}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !formData.theatreCode || !formData.floorName || !formData.tvCode}
              className="activate-button"
            >
              {loading ? "Activating..." : "Activate TV"}
              <FiArrowRight />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
