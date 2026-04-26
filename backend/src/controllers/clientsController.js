// Clients controller
import db from "../config/db.js";

// Get all clients
export const getAllClients = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM clients ORDER BY createdAt DESC");
    res.json(rows);
  } catch (error) {
    console.error("Error fetching clients:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get client by ID
export const getClientById = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM clients WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Client not found" });
    res.json(rows[0]);
  } catch (error) {
    console.error("Error fetching client:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Create client
export const createClient = async (req, res) => {
  const { firstName, lastName, phone, email } = req.body;

  try {
    const [result] = await db.query(
      "INSERT INTO clients (firstName, lastName, phone, email) VALUES (?, ?, ?, ?)",
      [firstName, lastName, phone, email]
    );

    res.json({ id: result.insertId, firstName, lastName, phone, email });
  } catch (error) {
    console.error("Error creating client:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Update client
export const updateClient = async (req, res) => {
  const { firstName, lastName, phone, email } = req.body;

  try {
    const [result] = await db.query(
      "UPDATE clients SET firstName = ?, lastName = ?, phone = ?, email = ? WHERE id = ?",
      [firstName, lastName, phone, email, req.params.id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: "Client not found" });

    res.json({ message: "Client updated successfully" });
  } catch (error) {
    console.error("Error updating client:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Delete client
export const deleteClient = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM clients WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Client not found" });
    res.json({ message: "Client deleted successfully" });
  } catch (error) {
    console.error("Error deleting client:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};