import { useState, useEffect } from "react";
import { FiPlus, FiEdit, FiTrash2, FiFilm, FiLayers, FiTv, FiX, FiCheck } from "react-icons/fi";
import Card from "../components/Card";
import { theatresApi, floorsApi, tvsApi } from "../../api/api";
import { notifications } from "../../shared/utils/notifications";
import Loader from "../../shared/components/Loader";
import "./theatres.css";

export default function Theatres() {
  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingTheatre, setEditingTheatre] = useState(null);

  // Form State
  const [formData, setFormData] = useState({ name: "", code: "" });
  const [newFloors, setNewFloors] = useState([{ name: "" }]); // Array for floors during creation

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [theatresList, floorsList, tvsList] = await Promise.all([
        theatresApi.list().catch(() => []),
        floorsApi.list().catch(() => []),
        tvsApi.list().catch(() => [])
      ]);

      const enrichedTheatres = theatresList.map(theatre => {
        const theatreFloors = floorsList.filter(f => f.theatreId === theatre.id);
        const floorIds = theatreFloors.map(f => f.id);
        const theatreTvs = tvsList.filter(t => floorIds.includes(t.floorId));
        return {
          ...theatre,
          stats: {
            floors: theatreFloors.length,
            activatedTvs: theatreTvs.length
          }
        };
      });

      setTheatres(enrichedTheatres || []);
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFloorInput = () => {
    setNewFloors([...newFloors, { name: "" }]);
  };

  const handleFloorChange = (index, value) => {
    const updatedFloors = [...newFloors];
    updatedFloors[index].name = value;
    setNewFloors(updatedFloors);
  };

  const handleRemoveFloorInput = (index) => {
    const updatedFloors = newFloors.filter((_, i) => i !== index);
    setNewFloors(updatedFloors);
  };

  const resetForm = () => {
    setEditingTheatre(null);
    setFormData({ name: "", code: "" });
    setNewFloors([{ name: "" }]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTheatre) {
        notifications.notify("Update functionality coming soon", "info");
        resetForm();
      } else {
        const createdTheatre = await theatresApi.create(formData);
        const validFloors = newFloors.filter(f => f.name.trim() !== "");
        if (validFloors.length > 0 && createdTheatre.id) {
          await Promise.all(validFloors.map(floor =>
            floorsApi.create({ name: floor.name, theatreId: createdTheatre.id })
          ));
        }
        notifications.notify("Theatre created successfully!", "success");
        resetForm();
        loadData();
      }
    } catch (error) {
      console.error("Failed to save theatre:", error);
      notifications.notify(error.error || "Failed to save theatre", "error");
    }
  };

  const handleEdit = (theatre) => {
    setEditingTheatre(theatre);
    setFormData({
      name: theatre.name,
      code: theatre.code,
    });
    setNewFloors([]); // Reset floors for edit
  };

  const handleDelete = async (theatre) => {
    if (!confirm(`Are you sure you want to delete theatre "${theatre.name}"?`)) return;
    try {
      notifications.notify("Delete functionality coming soon", "info");
    } catch (error) {
      notifications.notify("Failed to delete", "error");
    }
  };

  if (loading) return <div className="theatres-loading"><Loader size="lg" /></div>;

  return (
    <div className="theatres-container">
      {/* Sidebar Form Panel */}
      <div className="theatre-form-panel">
        <h2 className="panel-title">
          {editingTheatre ? "Edit Theatre" : "Add New Theatre"}
        </h2>
        <form onSubmit={handleSubmit} className="panel-form">
          <div className="form-group">
            <label>Theatre Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              placeholder="e.g. PVR Nexus"
            />
          </div>
          <div className="form-group">
            <label>Theatre Code</label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              required
              disabled={!!editingTheatre}
              placeholder="e.g. PVR-NEX"
            />
          </div>

          {!editingTheatre && (
            <div className="floors-section">
              <div className="section-header">
                <label>Floors</label>
                <button type="button" onClick={handleAddFloorInput} className="add-floor-link">
                  + Add
                </button>
              </div>
              <div className="floors-list">
                {newFloors.map((floor, index) => (
                  <div key={index} className="floor-row">
                    <input
                      type="text"
                      value={floor.name}
                      onChange={(e) => handleFloorChange(index, e.target.value)}
                      placeholder={`Floor ${index + 1}`}
                    />
                    {newFloors.length > 1 && (
                      <button type="button" onClick={() => handleRemoveFloorInput(index)} className="remove-floor-icon">
                        <FiX />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="form-actions">
            {editingTheatre && (
              <button type="button" onClick={resetForm} className="btn-secondary">
                Cancel
              </button>
            )}
            <button type="submit" className="btn-primary full-width">
              {editingTheatre ? "Update Theatre" : "Create Theatre"}
            </button>
          </div>
        </form>
      </div>

      {/* Main Content List */}
      <div className="theatres-list-content">
        <div className="list-header">
          <h2>All Theatres ({theatres.length})</h2>
        </div>
        <div className="theatres-grid">
          {theatres.map((theatre) => (
            <Card key={theatre.id} className="theatres-card">
              <div className="theatres-card-header">
                <div>
                  <h3>{theatre.name}</h3>
                  <span className="theatre-code-badge">{theatre.code}</span>
                </div>
                <div className="theatres-card-actions">
                  <button onClick={() => handleEdit(theatre)} className="icon-btn" title="Edit">
                    <FiEdit />
                  </button>
                  <button onClick={() => handleDelete(theatre)} className="icon-btn delete-btn" title="Delete">
                    <FiTrash2 />
                  </button>
                </div>
              </div>
              <div className="theatres-card-stats">
                <div className="stat-item">
                  <FiLayers /> {theatre.stats?.floors || 0} Floors
                </div>
                <div className="stat-item">
                  <FiTv /> {theatre.stats?.activatedTvs || 0} TVs
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
