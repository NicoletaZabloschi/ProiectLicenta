// Appointments API
import api from "./axios";

// Get all appointments
export const getAppointments = async () => {
  const res = await api.get("/appointments");
  return res.data;
};

// Get appointment by ID
export const getAppointment = async (id) => {
  const res = await api.get(`/appointments/${id}`);
  return res.data;
};

// Create new appointment
export const createAppointment = async (data) => {
  const res = await api.post("/appointments", data);
  return res.data;
};

// Update existing appointment
export const updateAppointment = async (id, data) => {
  const res = await api.put(`/appointments/${id}`, data);
  return res.data;
};

// Delete appointment
export const deleteAppointment = async (id) => {
  const res = await api.delete(`/appointments/${id}`);
  return res.data;
};

// Get available time slots
export const  getAvailableSlots = async (params) => {
  const res = await api.get("/appointments/available", { params });
  return res.data;
};