// Specializations API
import api from "./axios";

// Get all specializations
export const getSpecializations = async () => {
  const res = await api.get("/specializations");
  return res.data;
};

// Get specialization by ID
export const getSpecialization = async (id) => {
  const res = await api.get(`/specializations/${id}`);
  return res.data;
};

// Create new specialization
export const createSpecialization = async (data) => {
  const res = await api.post("/specializations", data);
  return res.data;
};

// Update existing specialization
export const updateSpecialization = async (id, data) => {
  const res = await api.put(`/specializations/${id}`, data);
  return res.data;
};

// Delete specialization
export const deleteSpecialization = async (id) => {
  const res = await api.delete(`/specializations/${id}`);
  return res.data;
};