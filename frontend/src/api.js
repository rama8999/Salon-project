import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// withCredentials = send/receive the Flask session cookie (same idea as ecom037)
export const api = axios.create({ baseURL: API_URL, withCredentials: true });

export function clearAuth() {
  localStorage.removeItem("admin");
  localStorage.removeItem("user");
}

// Session expired / not logged in -> clear local data and go to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config?.skipAuthRedirect) {
      clearAuth();
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);
