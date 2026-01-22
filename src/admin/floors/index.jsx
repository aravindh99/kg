import { useState, useEffect } from "react";
import { FiPlus, FiEdit, FiTrash2, FiLayers, FiFilm } from "react-icons/fi";
import Card from "../components/Card";
import { theatresApi, floorsApi } from "../../api/api";
import { notifications } from "../../shared/utils/notifications";
import Loader from "../../shared/components/Loader";
import "./floors.css";

export default function Floors() {
  const [floors, setFloors] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFloor, setEditingFloor] = useState(null);
  const [formData, setFormData] = useState({ name: "", theatreId: "" });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [floorsData, theatresData] = await Promise.all([
        floorsApi.list().catch(() => []),
        theatresApi.list().catch(() => []),
      ]);
      setFloors(floorsData || []);
      setTheatres(theatresData || []);
    } catch (error) {
      console.error("Failed to load data:", error);
      notifications.notify("Failed to load floors", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingFloor) {
        // Update not available in backend yet
        notifications.notify("Update functionality coming soon", "info");
        setShowModal(false);
        setEditingFloor(null);
        setFormData({ name: "", theatreId: "" });
      } else {
        await floorsApi.create({
          name: formData.name,
          theatreId: parseInt(formData.theatreId),
        });
        notifications.notify("Floor created successfully!", "success");
        setShowModal(false);
        setFormData({ name: "", theatreId: "" });
        loadData();
      }
    } catch (error) {
      console.error("Failed to save floor:", error);
      notifications.notify(
        error.error || "Failed to save floor",
        "error"
      );
    }
  };

  const handleEdit = (floor) => {
    setEditingFloor(floor);
    setFormData({
      name: floor.name,
      theatreId: floor.theatreId || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (floor) => {
    if (!confirm(`Are you sure you want to delete floor "${floor.name}"?`)) return;
    try {
      // Delete not available in backend yet
      notifications.notify("Delete functionality coming soon", "info");
    } catch (error) {
      console.error("Failed to delete floor:", error);
      notifications.notify(
        error.error || "Failed to delete floor",
        "error"
      );
    }
  };

  const openCreateModal = () => {
    setEditingFloor(null);
    setFormData({ name: "", theatreId: "" });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingFloor(null);
    setFormData({ name: "", theatreId: "" });
  };

  if (loading) {
    return (
      <div className="floors-loading">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="floors">
      <div className="floors-header">
        <h1 className="floors-title">Floors</h1>
        <button onClick={openCreateModal} className="floors-add-btn">
          <FiPlus />
          Add Floor
        </button>
      </div>

      {showModal && (
        <div className="floors-modal-overlay" onClick={closeModal}>
          <div className="floors-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="floors-modal-title">
              {editingFloor ? "Edit Floor" : "Add New Floor"}
            </h2>
            <form onSubmit={handleSubmit} className="floors-form">
              <div className="floors-form-group">
                <label>Theatre</label>
                <select
                  value={formData.theatreId}
                  onChange={(e) => setFormData({ ...formData, theatreId: e.target.value })}
                  required
                  disabled={!!editingFloor}
                >
                  <option value="">Select theatre</option>
                  {theatres.map((theatre) => (
                    <option key={theatre.id} value={theatre.id}>
                      {theatre.name} ({theatre.code})
                    </option>
                  ))}
                </select>
              </div>
              <div className="floors-form-group">
                <label>Floor Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Floor 1, Ground Floor"
                  required
                />
              </div>
              <div className="floors-form-actions">
                <button type="button" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit">
                  {editingFloor ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="floors-grid">
        {floors.length === 0 ? (
          <Card className="floors-empty">
            <div className="floors-empty-content">
              <FiLayers className="floors-empty-icon" />
              <p>No floors found</p>
              <p className="floors-empty-hint">Create a floor to organize TVs by level</p>
            </div>
          </Card>
        ) : (
          floors.map((floor) => {
            const theatre = theatres.find((t) => t.id === floor.theatreId);
            return (
              <Card key={floor.id} className="floors-card">
                <div className="floors-card-header">
                  <div>
                    <h3>{floor.name}</h3>
                    <p className="floors-card-theatre">
                      <FiFilm /> {theatre?.name || "Unknown Theatre"}
                    </p>
                  </div>
                  <div className="floors-card-actions">
                    <button
                      onClick={() => handleEdit(floor)}
                      className="floors-action-btn"
                      title="Edit"
                    >
                      <FiEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(floor)}
                      className="floors-action-btn floors-action-delete"
                      title="Delete"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
