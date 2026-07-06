import axios from "axios";

// In local dev, VITE_API_URL is unset, so requests go to "/api" and Vite's
// proxy (see vite.config.js) forwards them to http://localhost:5000.
// In production, set VITE_API_URL to your deployed backend URL
// (e.g. https://your-backend.onrender.com/api) as an environment variable
// on your hosting platform (Vercel/Netlify).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
