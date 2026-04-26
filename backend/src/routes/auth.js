// Auth routes
import express from "express";
import { login } from "../controllers/authController.js";

const router = express.Router();

router.post("/login", login);

router.get("/me", (req, res) => {
  res.json({ username: "admin", role: "admin" });
});

export default router;