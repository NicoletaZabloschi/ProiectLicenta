// Vehicles controller
import db from "../config/db.js";

// Normalize vehicle object
const normalizeVehicle = (v) => ({
  id: Number(v.id),
  clientId: Number(v.clientId),
  make: v.make,
  model: v.model,
  year: Number(v.year),
  licensePlate: v.licensePlate,
  createdAt: v.createdAt,
});

// Get all vehicles
export const getAllVehicles = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM vehicles ORDER BY createdAt DESC"
    );
    res.json(rows.map(normalizeVehicle));
  } catch (error) {
    console.error("Error fetching vehicles:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get vehicle by ID
export const getVehicleById = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM vehicles WHERE id = ?",
      [req.params.id]
    );

    if (rows.length === 0)
      return res.status(404).json({ error: "Vehicle not found" });

    res.json(normalizeVehicle(rows[0]));
  } catch (error) {
    console.error("Error fetching vehicle:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get vehicles by client ID
export const getVehiclesByClient = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM vehicles WHERE clientId = ?",
      [req.params.clientId]
    );
    res.json(rows.map(normalizeVehicle));
  } catch (error) {
    console.error("Error fetching vehicles by client:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Create vehicle
export const createVehicle = async (req, res) => {
  const { clientId, make, model, year, licensePlate } = req.body;

  try {
    const [result] = await db.query(
      "INSERT INTO vehicles (clientId, make, model, year, licensePlate) VALUES (?, ?, ?, ?, ?)",
      [clientId, make, model, year, licensePlate]
    );

    res.json(
      normalizeVehicle({
        id: result.insertId,
        clientId,
        make,
        model,
        year,
        licensePlate,
        createdAt: new Date(),
      })
    );
  } catch (error) {
    console.error("Error creating vehicle:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update vehicle
export const updateVehicle = async (req, res) => {
  const { clientId, make, model, year, licensePlate } = req.body;

  try {
    const [result] = await db.query(
      "UPDATE vehicles SET clientId = ?, make = ?, model = ?, year = ?, licensePlate = ? WHERE id = ?",
      [clientId, make, model, year, licensePlate, req.params.id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Vehicle not found" });

    res.json({ message: "Vehicle updated successfully" });
  } catch (error) {
    console.error("Error updating vehicle:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Delete vehicle
export const deleteVehicle = async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM vehicles WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Vehicle not found" });

    res.json({ message: "Vehicle deleted successfully" });
  } catch (error) {
    console.error("Error deleting vehicle:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};