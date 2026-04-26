// Reports API
import api from "./axios";

// Appointments report
export const getAppointmentReport = async (params = {}) => {
  const res = await api.get("/reports/appointments", { params });
  return res.data;
};

// Revenue report
export const getRevenueReport = async (params = {}) => {
  const res = await api.get("/reports/revenue", { params });
  return res.data;
};

// Mechanic performance report
export const getMechanicReport = async (params = {}) => {
  const res = await api.get("/reports/mechanics", { params });
  return res.data;
};