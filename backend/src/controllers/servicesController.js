// Services controller
import db from "../config/db.js";

// Normalize service object
const normalizeService = (s) => ({
  id: Number(s.id),
  name: s.name,
  description: s.description || "",
  price: Number(s.price),
  durationMinutes: Number(s.durationMinutes),
  specializationId: Number(s.specializationId),
  specializationName: s.specializationName || null,
  createdAt: s.createdAt,
});

// Get all services (optional filtering)
export const getAllServices = async (req, res) => {
  try {
    const { specializationId } = req.query;

    let query = `
      SELECT s.*, sp.name AS specializationName
      FROM services s
      LEFT JOIN specializations sp ON sp.id = s.specializationId
    `;

    const params = [];

    if (specializationId) {
      query += ` WHERE s.specializationId = ? `;
      params.push(specializationId);
    }

    query += ` ORDER BY s.createdAt DESC `;

    const [rows] = await db.query(query, params);
    res.json(rows.map(normalizeService));
  } catch (error) {
    console.error("Error fetching services:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get service by ID
export const getServiceById = async (req, res) => {
  try {
    const [rows] = await db.query(
      `
      SELECT s.*, sp.name AS specializationName
      FROM services s
      LEFT JOIN specializations sp ON sp.id = s.specializationId
      WHERE s.id = ?
      `,
      [req.params.id]
    );

    if (rows.length === 0) return res.status(404).json({ error: "Service not found" });

    res.json(normalizeService(rows[0]));
  } catch (error) {
    console.error("Error fetching service:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Create service
export const createService = async (req, res) => {
  const { name, description, price, durationMinutes, specializationId } = req.body;

  try {
    const [result] = await db.query(
      `
      INSERT INTO services (name, description, price, durationMinutes, specializationId)
      VALUES (?, ?, ?, ?, ?)
      `,
      [name, description, price, durationMinutes, specializationId]
    );

    res.json(
      normalizeService({
        id: result.insertId,
        name,
        description,
        price,
        durationMinutes,
        specializationId,
        createdAt: new Date(),
        specializationName: null,
      })
    );
  } catch (error) {
    console.error("Error creating service:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update service
export const updateService = async (req, res) => {
  const { name, description, price, durationMinutes, specializationId } = req.body;

  try {
    const [result] = await db.query(
      `
      UPDATE services 
      SET name = ?, description = ?, price = ?, durationMinutes = ?, specializationId = ?
      WHERE id = ?
      `,
      [name, description, price, durationMinutes, specializationId, req.params.id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: "Service not found" });

    res.json({ message: "Service updated successfully" });
  } catch (error) {
    console.error("Error updating service:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Delete service
export const deleteService = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM services WHERE id = ?", [req.params.id]);

    if (result.affectedRows === 0) return res.status(404).json({ error: "Service not found" });

    res.json({ message: "Service deleted successfully" });
  } catch (error) {
    console.error("Error deleting service:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};