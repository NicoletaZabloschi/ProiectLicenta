// Mechanics API
import api from "./axios";

// Get all mechanics
export const getMechanics = async () => {
  const res = await api.get("/mechanics");
  return res.data;
};

// Get mechanic by ID
export const getMechanic = async (id) => {
  const res = await api.get(`/mechanics/${id}`);
  return res.data;
};

// Create new mechanic
export const createMechanic = async (data) => {
  const res = await api.post("/mechanics", data);
  return res.data;
};

// Update existing mechanic
export const updateMechanic = async (id, data) => {
  const res = await api.put(`/mechanics/${id}`, data);
  return res.data;
};

// Delete mechanic
export const deleteMechanic = async (id) => {
  const res = await api.delete(`/mechanics/${id}`);
  return res.data;
};