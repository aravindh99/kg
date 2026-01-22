import { useState, useEffect } from "react";
import { FiLink, FiSave, FiFilm, FiLayers, FiTv } from "react-icons/fi";
import Card from "../components/Card";
import { theatresApi, floorsApi, tvsApi, playlistsApi, configApi } from "../../api/api";
import { notifications } from "../../shared/utils/notifications";
import Loader from "../../shared/components/Loader";
import "./assign.css";

export default function Assign() {
  const [theatres, setTheatres] = useState([]);
  const [floors, setFloors] = useState([]);
  const [tvs, setTvs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignmentLevel, setAssignmentLevel] = useState("tv"); // "theatre", "floor", "tv"
  const [selectedTheatre, setSelectedTheatre] = useState("");
  const [selectedFloor, setSelectedFloor] = useState("");
  const [selectedTv, setSelectedTv] = useState("");
  const [selectedPlaylist, setSelectedPlaylist] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedTheatre) {
      loadFloors();
    }
  }, [selectedTheatre]);

  useEffect(() => {
    if (selectedFloor) {
      loadTvs();
    }
  }, [selectedFloor]);

  const loadData = async () => {
    try {
      const [theatresData, playlistsData] = await Promise.all([
        theatresApi.list().catch(() => []),
        playlistsApi.list().catch(() => []),
      ]);
      setTheatres(theatresData || []);
      setPlaylists(playlistsData || []);
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadFloors = async () => {
    try {
      const data = await floorsApi.list(selectedTheatre);
      setFloors(data || []);
      setSelectedFloor("");
      setTvs([]);
      setSelectedTv("");
    } catch (error) {
      console.error("Failed to load floors:", error);
    }
  };

  const loadTvs = async () => {
    try {
      const data = await tvsApi.list();
      const filtered = data.filter((tv) => tv.floorId === parseInt(selectedFloor));
      setTvs(filtered || []);
      setSelectedTv("");
    } catch (error) {
      console.error("Failed to load TVs:", error);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    
    let targetId, targetType;
    
    if (assignmentLevel === "theatre") {
      if (!selectedTheatre || !selectedPlaylist) {
        notifications.notify("Please select theatre and playlist", "warning");
        return;
      }
      targetType = "theatre";
      targetId = parseInt(selectedTheatre);
    } else if (assignmentLevel === "floor") {
      if (!selectedTheatre || !selectedFloor || !selectedPlaylist) {
        notifications.notify("Please select theatre, floor, and playlist", "warning");
        return;
      }
      targetType = "floor";
      targetId = parseInt(selectedFloor);
    } else {
      if (!selectedTheatre || !selectedFloor || !selectedTv || !selectedPlaylist) {
        notifications.notify("Please select all fields", "warning");
        return;
      }
      targetType = "tv";
      targetId = parseInt(selectedTv);
    }

    setSaving(true);
    try {
      await configApi.assign({
        targetType,
        targetId,
        playlistId: parseInt(selectedPlaylist),
      });
      
      const levelName = assignmentLevel === "theatre" ? "theatre" 
        : assignmentLevel === "floor" ? "floor" 
        : "TV";
      
      notifications.notify(
        `Playlist assigned to ${levelName} successfully!`,
        "success"
      );
      
      // Reset form
      setSelectedTv("");
      setSelectedPlaylist("");
      if (assignmentLevel === "theatre") {
        setSelectedFloor("");
      }
    } catch (error) {
      console.error("Failed to assign:", error);
      notifications.notify(
        error.error || "Failed to assign playlist",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="assign-loading">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="assign">
      <div className="assign-header">
        <h1 className="assign-title">Assign Playlist</h1>
        <p className="assign-subtitle">Assign playlists to theatres, floors, or individual TVs</p>
      </div>

      <Card className="assign-card">
        <div className="assign-level-selector">
          <button
            type="button"
            className={`assign-level-btn ${assignmentLevel === "theatre" ? "active" : ""}`}
            onClick={() => {
              setAssignmentLevel("theatre");
              setSelectedFloor("");
              setSelectedTv("");
            }}
          >
            <FiFilm />
            <span>Theatre</span>
          </button>
          <button
            type="button"
            className={`assign-level-btn ${assignmentLevel === "floor" ? "active" : ""}`}
            onClick={() => {
              setAssignmentLevel("floor");
              setSelectedTv("");
            }}
          >
            <FiLayers />
            <span>Floor</span>
          </button>
          <button
            type="button"
            className={`assign-level-btn ${assignmentLevel === "tv" ? "active" : ""}`}
            onClick={() => setAssignmentLevel("tv")}
          >
            <FiTv />
            <span>TV</span>
          </button>
        </div>

        <form onSubmit={handleAssign} className="assign-form">
          <div className="assign-form-row">
            <div className="assign-form-group">
              <label>
                <FiLink />
                Theatre
              </label>
              <select
                value={selectedTheatre}
                onChange={(e) => setSelectedTheatre(e.target.value)}
                required
              >
                <option value="">Select theatre</option>
                {theatres.map((theatre) => (
                  <option key={theatre.id} value={theatre.id}>
                    {theatre.name}
                  </option>
                ))}
              </select>
            </div>

            {(assignmentLevel === "floor" || assignmentLevel === "tv") && (
              <div className="assign-form-group">
                <label>
                  <FiLink />
                  Floor
                </label>
                <select
                  value={selectedFloor}
                  onChange={(e) => setSelectedFloor(e.target.value)}
                  disabled={!selectedTheatre}
                  required
                >
                  <option value="">Select floor</option>
                  {floors.map((floor) => (
                    <option key={floor.id} value={floor.id}>
                      {floor.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {assignmentLevel === "tv" && (
              <div className="assign-form-group">
                <label>
                  <FiLink />
                  TV
                </label>
                <select
                  value={selectedTv}
                  onChange={(e) => setSelectedTv(e.target.value)}
                  disabled={!selectedFloor}
                  required
                >
                  <option value="">Select TV</option>
                  {tvs.map((tv) => (
                    <option key={tv.id} value={tv.id}>
                      {tv.tvCode}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="assign-form-group">
              <label>
                <FiLink />
                Playlist
              </label>
              <select
                value={selectedPlaylist}
                onChange={(e) => setSelectedPlaylist(e.target.value)}
                required
              >
                <option value="">Select playlist</option>
                {playlists.map((playlist) => (
                  <option key={playlist.id} value={playlist.id}>
                    {playlist.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="assign-form-actions">
            <button type="submit" disabled={saving} className="assign-submit-btn">
              <FiSave />
              {saving ? "Assigning..." : `Assign to ${assignmentLevel}`}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
