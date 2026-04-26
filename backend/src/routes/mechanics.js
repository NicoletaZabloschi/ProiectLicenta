// Mechanics routes
import express from "express";
import {
  getAllMechanics,
  getMechanicById,
  createMechanic,
  updateMechanic,
  deleteMechanic,
} from "../controllers/mechanicsController.js";

const router = express.Router();

router.get("/", getAllMechanics);
router.get("/:id", getMechanicById);
router.post("/", createMechanic);
router.put("/:id", updateMechanic);
router.delete("/:id", deleteMechanic);

export default router;