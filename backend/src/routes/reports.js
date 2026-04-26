// Reports routes
import express from "express";
import {
  getAppointmentReport,
  getRevenueReport,
  getMechanicReport,
} from "../controllers/reportsController.js";

const router = express.Router();

// Appointments report
router.get("/appointments", getAppointmentReport);

// Revenue report
router.get("/revenue", getRevenueReport);

// Mechanic performance report
router.get("/mechanics", getMechanicReport);

export default router;