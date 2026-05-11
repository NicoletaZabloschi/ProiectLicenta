// Reports routes
import express from "express";
import {
  getAppointmentReport,
  getRevenueReport,
} from "../controllers/reportsController.js";

const router = express.Router();

// Appointments report
router.get("/appointments", getAppointmentReport);

// Revenue report
router.get("/revenue", getRevenueReport);

export default router;