// src/services/api.ts
import axios from "axios";

const base = import.meta.env.VITE_API_URL ?? "http://192.168.1.14:3333";

const api = axios.create({
  baseURL: base,
  timeout: 10000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token && config.headers)
      config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      // optionally: window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
