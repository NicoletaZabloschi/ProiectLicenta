// Specializations controller
import db from "../config/db.js";

// Normalize specialization object
const normalize = (s) => ({
  id: Number(s.id),
  name: s.name,
});

// Get all specializations
export const getAllSpecializations = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM specializations ORDER BY name ASC"
    );
    res.json(rows.map(normalize));
  } catch (err) {
    console.error("Error fetching specializations:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get specialization by ID
export const getSpecializationById = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM specializations WHERE id = ?",
      [req.params.id]
    );

    if (rows.length === 0)
      return res.status(404).json({ error: "Specialization not found" });

    res.json(normalize(rows[0]));
  } catch (err) {
    console.error("Error fetching specialization:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Create specialization
export const createSpecialization = async (req, res) => {
  const { name } = req.body;

  try {
    const [result] = await db.query(
      "INSERT INTO specializations (name) VALUES (?)",
      [name]
    );

    res.json({ id: result.insertId, name });
  } catch (err) {
    console.error("Error creating specialization:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update specialization
export const updateSpecialization = async (req, res) => {
  const { name } = req.body;

  try {
    const [result] = await db.query(
      "UPDATE specializations SET name = ? WHERE id = ?",
      [name, req.params.id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Specialization not found" });

    res.json({ message: "Specialization updated successfully" });
  } catch (err) {
    console.error("Error updating specialization:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Delete specialization
export const deleteSpecialization = async (req, res) => {
  try {
    const [[mechanic]] = await db.query(
      "SELECT id FROM mechanics WHERE specializationId = ? LIMIT 1",
      [req.params.id]
    );
    if (mechanic)
      return res
        .status(400)
        .json({ error: "Cannot delete specialization: mechanics are assigned to it" });

    const [[service]] = await db.query(
      "SELECT id FROM services WHERE specializationId = ? LIMIT 1",
      [req.params.id]
    );
    if (service)
      return res
        .status(400)
        .json({ error: "Cannot delete specialization: services are assigned to it" });

    const [result] = await db.query(
      "DELETE FROM specializations WHERE id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Specialization not found" });

    res.json({ message: "Specialization deleted successfully" });
  } catch (err) {
    console.error("Error deleting specialization:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};