// Express app configuration
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import clientsRoutes from "./routes/clients.js";
import vehiclesRoutes from "./routes/vehicles.js";
import mechanicsRoutes from "./routes/mechanics.js";
import servicesRoutes from "./routes/services.js";
import appointmentsRoutes from "./routes/appointments.js";
import dashboardRoutes from "./routes/dashboard.js";
import reportsRoutes from "./routes/reports.js";
import specializationsRoutes from "./routes/specializations.js";

const app = express();

// CORS configuration
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/clients", clientsRoutes);
app.use("/api/vehicles", vehiclesRoutes);
app.use("/api/mechanics", mechanicsRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/appointments", appointmentsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/specializations", specializationsRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Backend is running" });
});

export default app;