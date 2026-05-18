// Auth controller
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import db from "../config/db.js";

// Login handler
export const login = async (req, res) => {
  const { username, password } = req.body;

  try {
    // Find user
    const [rows] = await db.query(
      "SELECT id, username, password FROM users WHERE username = ?",
      [username]
    );

    if (!rows.length) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = rows[0];

    // Validate password
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, username: user.username }, // Payload
      process.env.JWT_SECRET, // Secret key
      { expiresIn: "1d" } // Expiration
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// Return authenticated user
export const me = async (req, res) => {
  res.json({ user: req.user });
};