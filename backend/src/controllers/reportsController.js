// Reports controller
import db from "../config/db.js";

// Normalize appointment report row
const normalizeAppointmentReport = (r) => ({
  id: Number(r.id),
  startTime: r.startTime,
  status: r.status,
  serviceName: r.serviceName,
  price: r.price != null ? Number(r.price) : null,
  clientName: r.clientName,
  mechanicName: r.mechanicName,
  vehicleName: r.vehicleName,
});

// Normalize revenue row
const normalizeRevenue = (r) => ({
  date: r.date,
  appointmentsCount: Number(r.appointmentsCount),
  totalRevenue: Number(r.totalRevenue),
});

// Normalize mechanic performance row
const normalizeMechanic = (r) => ({
  mechanicId: Number(r.mechanicId),
  mechanicName: r.mechanicName,
  appointmentsCount: Number(r.appointmentsCount),
  totalMinutes: Number(r.totalMinutes),
  totalRevenue: Number(r.totalRevenue),
});

// Build date range
const buildRange = (from, to) => {
  const fromDate = from ? `${from} 00:00:00` : "1970-01-01 00:00:00";
  const toDate = to ? `${to} 23:59:59` : "2999-12-31 23:59:59";
  return [fromDate, toDate];
};

// Appointments report
export const getAppointmentReport = async (req, res) => {
  const { from, to, status } = req.query;
  const [fromDate, toDate] = buildRange(from, to);

  let params = [fromDate, toDate];
  let statusClause = "";

  if (status) {
    statusClause = "AND a.status = ?";
    params.push(status);
  }

  const sql = `
    SELECT
      a.id,
      a.startTime,
      a.status,
      s.name AS serviceName,
      s.price AS price,
      CONCAT(c.firstName, ' ', c.lastName) AS clientName,
      CONCAT(m.firstName, ' ', m.lastName) AS mechanicName,
      CONCAT(v.make, ' ', v.model, ' (', v.licensePlate, ')') AS vehicleName
    FROM appointments a
    LEFT JOIN services s ON s.id = a.serviceId
    LEFT JOIN clients c ON c.id = a.clientId
    LEFT JOIN mechanics m ON m.id = a.mechanicId
    LEFT JOIN vehicles v ON v.id = a.vehicleId
    WHERE a.startTime BETWEEN ? AND ?
    ${statusClause}
    ORDER BY a.startTime ASC
  `;

  try {
    const [rows] = await db.query(sql, params);
    res.json(rows.map(normalizeAppointmentReport));
  } catch (error) {
    console.error("Error loading appointment report:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Revenue report
export const getRevenueReport = async (req, res) => {
  const { from, to } = req.query;
  const [fromDate, toDate] = buildRange(from, to);

  const sql = `
    SELECT
      DATE(a.startTime) AS date,
      COUNT(*) AS appointmentsCount,
      COALESCE(SUM(s.price), 0) AS totalRevenue
    FROM appointments a
    LEFT JOIN services s ON s.id = a.serviceId
    WHERE a.startTime BETWEEN ? AND ?
      AND a.status = 'completed'
    GROUP BY DATE(a.startTime)
    ORDER BY DATE(a.startTime)
  `;

  try {
    const [rows] = await db.query(sql, [fromDate, toDate]);
    res.json(rows.map(normalizeRevenue));
  } catch (error) {
    console.error("Error loading revenue report:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Mechanic performance report
export const getMechanicReport = async (req, res) => {
  const { from, to } = req.query;
  const [fromDate, toDate] = buildRange(from, to);

  const sql = `
    SELECT
      m.id AS mechanicId,
      CONCAT(m.firstName, ' ', m.lastName) AS mechanicName,
      COUNT(a.id) AS appointmentsCount,
      COALESCE(SUM(s.durationMinutes), 0) AS totalMinutes,
      COALESCE(SUM(s.price), 0) AS totalRevenue
    FROM mechanics m
    LEFT JOIN appointments a ON a.mechanicId = m.id
      AND a.startTime BETWEEN ? AND ?
      AND a.status = 'completed'
    LEFT JOIN services s ON s.id = a.serviceId
    GROUP BY m.id
    ORDER BY totalRevenue DESC
  `;

  try {
    const [rows] = await db.query(sql, [fromDate, toDate]);
    res.json(rows.map(normalizeMechanic));
  } catch (error) {
    console.error("Error loading mechanic report:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};