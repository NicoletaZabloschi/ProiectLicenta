// Specializations routes
import express from "express";
import {
  getAllSpecializations,
  getSpecializationById,
  createSpecialization,
  updateSpecialization,
  deleteSpecialization,
} from "../controllers/specializationsController.js";

const router = express.Router();

router.get("/", getAllSpecializations);
router.get("/:id", getSpecializationById);
router.post("/", createSpecialization);
router.put("/:id", updateSpecialization);
router.delete("/:id", deleteSpecialization);

export default router;