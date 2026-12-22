import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080/api";

/**
 * Shared Axios instance for all Restroos backend API calls.
 * Automatically attaches JWT Bearer token and handles 401 unauthorized responses.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("restroos_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("restroos_token");
      localStorage.removeItem("restroos_user");
      const path = window.location.pathname;
      if (path !== "/signin" && path !== "/signup" && path !== "/login" && path !== "/register") {
        window.location.href = "/signin";
      }
    }
    return Promise.reject(error);
  },
);

export default api;
