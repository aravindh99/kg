import { useState, useEffect, useRef } from "react";
import Fullscreen from "../../shared/components/Fullscreen";
import { configApi, tvsApi } from "../../api/api";
import Loader from "../../shared/components/Loader";
import "./player.css";

// Request fullscreen on Android TV
const requestFullscreen = () => {
  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {
      // Ignore errors
    });
  } else if (document.documentElement.webkitRequestFullscreen) {
    document.documentElement.webkitRequestFullscreen();
  } else if (document.documentElement.mozRequestFullScreen) {
    document.documentElement.mozRequestFullScreen();
  } else if (document.documentElement.msRequestFullscreen) {
    document.documentElement.msRequestFullscreen();
  }
};

const API_BASE_URL = (import.meta.env.VITE_API_URL && !import.meta.env.VITE_API_URL.includes("localhost"))
  ? import.meta.env.VITE_API_URL
  : `http://${window.location.hostname}:5000`;

export default function Player() {
  const [playlist, setPlaylist] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const videoRef = useRef(null);
  const imageTimeoutRef = useRef(null);
  const tvCode = localStorage.getItem("kg_cinemas_tv_code");
  const tvId = localStorage.getItem("kg_cinemas_tv_id");

  useEffect(() => {
    if (!tvCode || !tvId) {
      window.location.href = "/tv/activate";
      return;
    }

    // Request fullscreen on Android TV
    requestFullscreen();

    // Prevent screen sleep on Android TV
    if (navigator.wakeLock) {
      navigator.wakeLock.request("screen").catch(() => {
        // Ignore errors
      });
    }

    loadPlaylist();
    const interval = setInterval(() => {
      sendHeartbeat();
    }, 30000); // Send heartbeat every 30 seconds

    const configInterval = setInterval(() => {
      checkForUpdates();
    }, 5000); // Check for updates every 5 seconds

    return () => {
      clearInterval(interval);
      clearInterval(configInterval);
      if (imageTimeoutRef.current) {
        clearTimeout(imageTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (playlist && playlist.ads && playlist.ads.length > 0) {
      playCurrentItem();
    }
  }, [currentIndex, playlist]);

  const loadPlaylist = async () => {
    try {
      const config = await configApi.getTvConfig(tvId);
      if (!config || !config.playlistId) {
        setError("No playlist assigned. Please assign a playlist from admin panel.");
        setLoading(false);
        return;
      }

      const data = await configApi.getTvPlaylist(config.playlistId);
      if (data && data.ads && data.ads.length > 0) {
        setPlaylist({ ...data, configVersion: config.configVersion });
        setCurrentIndex(0);
        setError("");
      } else {
        setError("Playlist is empty. Please add ads to the playlist.");
      }
    } catch (err) {
      console.error("Failed to load playlist:", err);
      setError(err.error || "Failed to load playlist. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const currentConfigState = useRef({
    playlistId: null,
    playlistVersion: null,
    configVersion: null,
  });

  const checkForUpdates = async () => {
    try {
      const config = await configApi.getTvConfig(tvId);
      if (!config) return;

      const { playlistId, playlistVersion, configVersion } = config;
      const currentState = currentConfigState.current;

      // Check if anything significant changed
      const hasChanged =
        currentState.playlistId !== playlistId ||
        currentState.playlistVersion !== playlistVersion ||
        currentState.configVersion !== configVersion;

      if (hasChanged) {
        console.log("Configuration changed, reloading playlist...");
        // Update local state to prevent repeated reloads
        currentConfigState.current = { playlistId, playlistVersion, configVersion };

        // Fetch new playlist data
        const data = await configApi.getTvPlaylist(playlistId);
        if (data && data.ads && data.ads.length > 0) {
          // Update playlist state seamlessly
          setPlaylist(prev => ({
            ...data,
            configVersion
          }));

          // Only reset index if playlist ID changed (new playlist assigned)
          // If just an update (version bump), try to keep playing or reset gracefully
          if (currentState.playlistId !== playlistId) {
            setCurrentIndex(0);
          }
          setError("");
        }
      }
    } catch (err) {
      console.error("Failed to check for updates:", err);
    }
  };

  const sendHeartbeat = async () => {
    try {
      await tvsApi.heartbeat({ tvId: parseInt(tvId) });
    } catch (err) {
      console.error("Failed to send heartbeat:", err);
      // Heartbeat failures are silent - TV will retry
    }
  };

  const playCurrentItem = () => {
    if (!playlist || !playlist.ads || playlist.ads.length === 0) return;

    const ad = playlist.ads[currentIndex];
    if (!ad) return;

    if (ad.type === "video") {
      if (videoRef.current) {
        videoRef.current.src = `${API_BASE_URL}/uploads/videos/${ad.filename}`;
        videoRef.current.play().catch((err) => {
          console.error("Failed to play video:", err);
          nextItem();
        });
      }
    } else {
      // Image
      const duration = ad.duration || 5;
      if (imageTimeoutRef.current) {
        clearTimeout(imageTimeoutRef.current);
      }
      imageTimeoutRef.current = setTimeout(() => {
        nextItem();
      }, duration * 1000);
    }
  };

  const nextItem = () => {
    if (!playlist || !playlist.ads) return;

    if (currentIndex < playlist.ads.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else if (playlist.repeat) {
      setCurrentIndex(0);
    } else {
      // Play fallback ad if available
      if (playlist.fallbackAd) {
        // Handle fallback ad
      }
    }
  };

  const handleVideoEnd = () => {
    nextItem();
  };

  const handleVideoError = () => {
    console.error("Video playback error");
    nextItem();
  };

  if (loading) {
    return (
      <Fullscreen>
        <div className="player-loading">
          <Loader size="xl" />
        </div>
      </Fullscreen>
    );
  }

  if (error) {
    return (
      <Fullscreen>
        <div className="player-error">
          <h1>{error}</h1>
          <p>Please contact administrator</p>
        </div>
      </Fullscreen>
    );
  }

  if (!playlist || !playlist.ads || playlist.ads.length === 0) {
    return (
      <Fullscreen>
        <div className="player-error">
          <h1>No content available</h1>
          <p>Waiting for playlist assignment...</p>
        </div>
      </Fullscreen>
    );
  }

  const currentAd = playlist.ads[currentIndex];

  if (!currentAd) {
    return (
      <Fullscreen>
        <div className="player-error">
          <h1>No ad available</h1>
        </div>
      </Fullscreen>
    );
  }

  return (
    <Fullscreen className="player-container">
      {currentAd.type === "video" ? (
        <video
          ref={videoRef}
          className="player-media"
          autoPlay
          muted
          onEnded={handleVideoEnd}
          onError={handleVideoError}
          playsInline
        />
      ) : (
        <img
          src={`${API_BASE_URL}/uploads/images/${currentAd.filename}`}
          alt={currentAd.originalName}
          className="player-media"
          onError={() => nextItem()}
        />
      )}
    </Fullscreen>
  );
}
