import { storage } from "../../shared/utils/storage";

export const auth = {
  isAuthenticated: () => {
    const token = storage.get("token");
    return !!token;
  },

  getToken: () => {
    return storage.get("token");
  },

  setToken: (token) => {
    return storage.set("token", token);
  },

  logout: () => {
    storage.remove("token");
    storage.clear();
    window.location.href = "/admin/login";
  },
};
