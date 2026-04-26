// Auth API
import api from "./axios";

// Login user
export const login = (username, password) =>
  api.post("/auth/login", { username, password });

// Logout user
export const logout = () => api.post("/auth/logout");

// Get authenticated user
export const getCurrentUser = () => api.get("/auth/me");