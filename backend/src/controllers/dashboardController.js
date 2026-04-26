// Dashboard statistics controller
import db from "../config/db.js";

// Get dashboard statistics
export const getStats = async (req, res) => {
  try {
    const [[clients]] = await db.query("SELECT COUNT(*) AS totalClients FROM clients");
    const [[vehicles]] = await db.query("SELECT COUNT(*) AS totalVehicles FROM vehicles");
    const [[mechanics]] = await db.query("SELECT COUNT(*) AS totalMechanics FROM mechanics");
    const [[services]] = await db.query("SELECT COUNT(*) AS totalServices FROM services");
    const [[appointments]] = await db.query(
      "SELECT COUNT(*) AS totalAppointments FROM appointments"
    );

    res.json({
      totalClients: clients.totalClients,
      totalVehicles: vehicles.totalVehicles,
      totalMechanics: mechanics.totalMechanics,
      totalServices: services.totalServices,
      totalAppointments: appointments.totalAppointments,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get next 5 upcoming appointments
export const getUpcomingAppointments = async (req, res) => {
  try {
    const [rows] = await db.query(
      `
      SELECT * 
      FROM appointments 
      WHERE appointmentDate >= NOW()
      ORDER BY appointmentDate ASC
      LIMIT 5
    `
    );

    res.json(rows);
  } catch (error) {
    console.error("Error fetching upcoming appointments:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};