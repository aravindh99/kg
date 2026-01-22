import { useEffect } from "react";
import "./Fullscreen.css";

const requestFullscreen = () => {
  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else if (document.documentElement.webkitRequestFullscreen) {
    document.documentElement.webkitRequestFullscreen();
  } else if (document.documentElement.mozRequestFullScreen) {
    document.documentElement.mozRequestFullScreen();
  } else if (document.documentElement.msRequestFullscreen) {
    document.documentElement.msRequestFullscreen();
  }
};

export default function Fullscreen({ children, className = "" }) {
  useEffect(() => {
    // Auto-request fullscreen on mount (for Android TV)
    requestFullscreen();

    const handleKeyPress = (e) => {
      // F11 or Back button on Android TV remote
      if (e.key === "F11" || e.key === "Backspace") {
        e.preventDefault();
        if (!document.fullscreenElement) {
          requestFullscreen();
        } else {
          if (document.exitFullscreen) {
            document.exitFullscreen();
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen();
          } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, []);

  return <div className={`fullscreen ${className}`}>{children}</div>;
}
