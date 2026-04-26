// Vehicles routes
import express from "express";
import {
  getAllVehicles,
  getVehicleById,
  getVehiclesByClient,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from "../controllers/vehiclesController.js";

const router = express.Router();

router.get("/", getAllVehicles);
router.get("/client/:clientId", getVehiclesByClient);
router.get("/:id", getVehicleById);
router.post("/", createVehicle);
router.put("/:id", updateVehicle);
router.delete("/:id", deleteVehicle);

export default router;