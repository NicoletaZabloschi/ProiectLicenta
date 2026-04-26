// Services API
import api from "./axios";

// Get all services (supports query params)
export const getServices = async (params = {}) => {
  const res = await api.get("/services", { params });
  return res.data;
};

// Get service by ID
export const getService = async (id) => {
  const res = await api.get(`/services/${id}`);
  return res.data;
};

// Create new service
export const createService = async (data) => {
  const res = await api.post("/services", data);
  return res.data;
};

// Update existing service
export const updateService = async (id, data) => {
  const res = await api.put(`/services/${id}`, data);
  return res.data;
};

// Delete service
export const deleteService = async (id) => {
  const res = await api.delete(`/services/${id}`);
  return res.data;
};