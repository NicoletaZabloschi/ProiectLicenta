// Dashboard routes
import express from "express";
import {
  getStats,
  getUpcomingAppointments,
} from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/stats", getStats);
router.get("/upcoming", getUpcomingAppointments);

export default router;