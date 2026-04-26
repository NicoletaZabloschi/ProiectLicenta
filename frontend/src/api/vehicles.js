// Vehicles API
import api from "./axios";

// Get all vehicles (supports query params)
export const getVehicles = async (params = {}) => {
  const res = await api.get("/vehicles", { params });
  return res.data;
};

// Create new vehicle
export const createVehicle = async (data) => {
  const res = await api.post("/vehicles", data);
  return res.data;
};

// Update existing vehicle
export const updateVehicle = async (id, data) => {
  const res = await api.put(`/vehicles/${id}`, data);
  return res.data;
};

// Delete vehicle
export const deleteVehicle = async (id) => {
  const res = await api.delete(`/vehicles/${id}`);
  return res.data;
};