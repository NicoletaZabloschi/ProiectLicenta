// Auth routes
import express from "express";
import { login, me } from "./auth.controller.js";
import { auth } from "./auth.middleware.js";

const router = express.Router();

// Login route
router.post("/login", login);

// Get current user (protected)
router.get("/me", auth, me);

export default router;