import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Attach token to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the server returns 401 (revoked/invalid/expired token),
// clear the session immediately and redirect to login.
// This is the bridge between backend token revocation and frontend logout.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      // Hard redirect so React state is fully reset
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default api;
