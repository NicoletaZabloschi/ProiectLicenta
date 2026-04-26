// Mechanics controller
import db from "../config/db.js";

// Normalize mechanic object
const normalizeMechanic = (m) => ({
  id: Number(m.id),
  firstName: m.firstName,
  lastName: m.lastName,
  specializationId: Number(m.specializationId),
  specializationName: m.specializationName || null,
  createdAt: m.createdAt,
});

// Get all mechanics
export const getAllMechanics = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT m.*, s.name AS specializationName
      FROM mechanics m
      LEFT JOIN specializations s ON s.id = m.specializationId
      ORDER BY m.createdAt DESC
    `);

    res.json(rows.map(normalizeMechanic));
  } catch (error) {
    console.error("Error fetching mechanics:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get mechanic by ID (with services)
export const getMechanicById = async (req, res) => {
  try {
    const [rows] = await db.query(
      `
      SELECT m.*, s.name AS specializationName
      FROM mechanics m
      LEFT JOIN specializations s ON s.id = m.specializationId
      WHERE m.id = ?
    `,
      [req.params.id]
    );

    if (rows.length === 0) return res.status(404).json({ error: "Mechanic not found" });

    const mechanic = normalizeMechanic(rows[0]);

    const [services] = await db.query(
      `
      SELECT sv.*, sp.name AS specializationName
      FROM mechanic_services ms
      JOIN services sv ON sv.id = ms.serviceId
      LEFT JOIN specializations sp ON sp.id = sv.specializationId
      WHERE ms.mechanicId = ?
    `,
      [req.params.id]
    );

    mechanic.services = services.map((s) => ({
      id: Number(s.id),
      name: s.name,
      description: s.description,
      price: Number(s.price),
      durationMinutes: Number(s.durationMinutes),
      specializationId: Number(s.specializationId),
      specializationName: s.specializationName,
    }));

    res.json(mechanic);
  } catch (error) {
    console.error("Error fetching mechanic:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Create mechanic
export const createMechanic = async (req, res) => {
  const { firstName, lastName, specializationId } = req.body;

  try {
    const [result] = await db.query(
      `
      INSERT INTO mechanics (firstName, lastName, specializationId)
      VALUES (?, ?, ?)
    `,
      [firstName, lastName, specializationId]
    );

    res.json({
      id: result.insertId,
      firstName,
      lastName,
      specializationId,
    });
  } catch (error) {
    console.error("Error creating mechanic:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update mechanic
export const updateMechanic = async (req, res) => {
  const { firstName, lastName, specializationId } = req.body;

  try {
    const [result] = await db.query(
      `
      UPDATE mechanics
      SET firstName = ?, lastName = ?, specializationId = ?
      WHERE id = ?
    `,
      [firstName, lastName, specializationId, req.params.id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: "Mechanic not found" });

    res.json({ message: "Mechanic updated successfully" });
  } catch (error) {
    console.error("Error updating mechanic:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Delete mechanic
export const deleteMechanic = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM mechanics WHERE id = ?", [req.params.id]);

    if (result.affectedRows === 0) return res.status(404).json({ error: "Mechanic not found" });

    res.json({ message: "Mechanic deleted successfully" });
  } catch (error) {
    console.error("Error deleting mechanic:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};