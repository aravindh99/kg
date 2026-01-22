import axios from "axios";

const getApiUrl = () => {
  // If we are in production or have a specific env set, use it. 
  // Otherwise fallback to dynamic hostname for local network dev.
  if (import.meta.env.VITE_API_URL && !import.meta.env.VITE_API_URL.includes("localhost")) {
    return import.meta.env.VITE_API_URL;
  }
  return `http://${window.location.hostname}:5000`;
};

export const API_BASE_URL = getApiUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("kg_cinemas_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("kg_cinemas_token");
      window.location.href = "/admin/login";
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

// API endpoints
export const theatresApi = {
  list: () => api.get("/api/theatres"),
  create: (data) => api.post("/api/theatres", data),
  update: (id, data) => api.put(`/api/theatres/${id}`, data),
  delete: (id) => api.delete(`/api/theatres/${id}`),
};

export const floorsApi = {
  list: (theatreId) => {
    if (theatreId) {
      return api.get(`/api/floors/theatre/${theatreId}`);
    }
    return api.get("/api/floors");
  },
  create: (data) => api.post("/api/floors", data),
};

export const tvsApi = {
  list: () => api.get("/api/tvs"),
  activate: (data) => api.post("/api/tvs/activate", data),
  heartbeat: (data) => api.post("/api/tvs/heartbeat", data),
};

export const adsApi = {
  list: () => api.get("/api/ads"),
  upload: (formData) => api.post("/api/ads", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }),
  remove: (id) => api.delete(`/api/ads/${id}`),
};

export const playlistsApi = {
  list: () => api.get("/api/playlists"),
  get: (id) => api.get(`/api/playlists/${id}`),
  create: (data) => api.post("/api/playlists", data),
  update: (id, data) => api.put(`/api/playlists/${id}`, data),
  delete: (id) => api.delete(`/api/playlists/${id}`),
  addAd: (data) => api.post("/api/playlists/add-ad", data),
  removeAd: (data) => api.post("/api/playlists/remove-ad", data),
  reorder: (data) => api.post("/api/playlists/reorder", data),
};

export const configApi = {
  assign: (data) => api.post("/api/config/assign", data),
  getTvConfig: (tvId) => api.get("/api/config/tv/config", { params: { tvId } }),
  getTvPlaylist: (playlistId) => api.get("/api/config/tv/playlist", { params: { playlistId } }),
};

export default api;
