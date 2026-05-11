// Appointments controller
import db from "../config/db.js";

// Normalize appointment object
const normalizeAppointment = (a) => ({
  id: Number(a.id),
  clientId: Number(a.clientId),
  vehicleId: Number(a.vehicleId),
  mechanicId: Number(a.mechanicId),
  serviceId: Number(a.serviceId),
  startTime: a.startTime,
  endTime: a.endTime,
  durationMinutes: Number(a.durationMinutes),
  notes: a.notes || "",

  clientName: a.clientName || null,
  vehicleName: a.vehicleName || null,
  mechanicName: a.mechanicName || null,
  serviceName: a.serviceName || null,

  mechanic: a.mechanic
    ? {
        id: Number(a.mechanic.id),
        firstName: a.mechanic.firstName,
        lastName: a.mechanic.lastName,
        specializationId: Number(a.mechanic.specializationId),
        specializationName: a.mechanic.specializationName,
      }
    : null,

  service: a.service
    ? {
        id: Number(a.service.id),
        name: a.service.name,
        durationMinutes: Number(a.service.durationMinutes),
        specializationId: Number(a.service.specializationId),
        specializationName: a.service.specializationName,
      }
    : null,
});

// Working hours check (Mon–Fri, 08:00–15:00)
function isWithinWorkingHours(dateString) {
  const [datePart, timePart] = dateString.split(" ");
  const [hour, minute] = timePart.split(":").map(Number);

  const d = new Date(datePart);
  const weekday = d.getDay();

  if (weekday === 0 || weekday === 6) return false;
  if (hour < 8) return false;
  if (hour > 15) return false;
  if (hour === 15 && minute > 0) return false;

  return true;
}

// Check mechanic schedule conflicts
async function mechanicHasConflict(mechanicId, startString, durationMinutes, excludeId = null) {
  const start = new Date(startString);
  const end = new Date(start.getTime() + durationMinutes * 60000);

  let query = `SELECT * FROM appointments WHERE mechanicId = ?`;
  const params = [mechanicId];

  if (excludeId) {
    query += ` AND id != ?`;
    params.push(excludeId);
  }

  const [rows] = await db.query(query, params);

  for (const appt of rows) {
    const apptStart = new Date(appt.startTime);
    const apptEnd = new Date(apptStart.getTime() + appt.durationMinutes * 60000);

    if (start < apptEnd && end > apptStart) return true;
  }

  return false;
}

// GET all appointments
export const getAllAppointments = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        a.*,

        c.firstName AS client_first,
        c.lastName AS client_last,

        v.make AS vehicle_make,
        v.model AS vehicle_model,
        v.licensePlate AS vehicle_plate,

        m.id AS mech_id,
        m.firstName AS mech_first,
        m.lastName AS mech_last,
        m.specializationId AS mech_specId,
        spm.name AS mech_specName,

        sv.id AS svc_id,
        sv.name AS svc_name,
        sv.durationMinutes AS svc_duration,
        sv.specializationId AS svc_specId,
        sps.name AS svc_specName

      FROM appointments a
      LEFT JOIN clients c ON c.id = a.clientId
      LEFT JOIN vehicles v ON v.id = a.vehicleId
      LEFT JOIN mechanics m ON m.id = a.mechanicId
      LEFT JOIN specializations spm ON spm.id = m.specializationId
      LEFT JOIN services sv ON sv.id = a.serviceId
      LEFT JOIN specializations sps ON sps.id = sv.specializationId
      ORDER BY a.startTime DESC
    `);

    const formatted = rows.map((r) =>
      normalizeAppointment({
        ...r,
        endTime: new Date(new Date(r.startTime).getTime() + r.durationMinutes * 60000),

        clientName: `${r.client_first} ${r.client_last}`,
        vehicleName: `${r.vehicle_make} ${r.vehicle_model} (${r.vehicle_plate})`,
        mechanicName: `${r.mech_first} ${r.mech_last}`,
        serviceName: r.svc_name,

        mechanic: {
          id: r.mech_id,
          firstName: r.mech_first,
          lastName: r.mech_last,
          specializationId: r.mech_specId,
          specializationName: r.mech_specName,
        },
        service: {
          id: r.svc_id,
          name: r.svc_name,
          durationMinutes: r.svc_duration,
          specializationId: r.svc_specId,
          specializationName: r.svc_specName,
        },
      })
    );

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching appointments:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET appointment by ID
export const getAppointmentById = async (req, res) => {
  try {
    const [rows] = await db.query(
      `
      SELECT 
        a.*,

        c.firstName AS client_first,
        c.lastName AS client_last,

        v.make AS vehicle_make,
        v.model AS vehicle_model,
        v.licensePlate AS vehicle_plate,

        m.id AS mech_id,
        m.firstName AS mech_first,
        m.lastName AS mech_last,
        m.specializationId AS mech_specId,
        spm.name AS mech_specName,

        sv.id AS svc_id,
        sv.name AS svc_name,
        sv.durationMinutes AS svc_duration,
        sv.specializationId AS svc_specId,
        sps.name AS svc_specName

      FROM appointments a
      LEFT JOIN clients c ON c.id = a.clientId
      LEFT JOIN vehicles v ON v.id = a.vehicleId
      LEFT JOIN mechanics m ON m.id = a.mechanicId
      LEFT JOIN specializations spm ON spm.id = m.specializationId
      LEFT JOIN services sv ON sv.id = a.serviceId
      LEFT JOIN specializations sps ON sps.id = sv.specializationId
      WHERE a.id = ?
    `,
      [req.params.id]
    );

    if (rows.length === 0) return res.status(404).json({ error: "Appointment not found" });

    const r = rows[0];

    const formatted = normalizeAppointment({
      ...r,
      endTime: new Date(new Date(r.startTime).getTime() + r.durationMinutes * 60000),

      clientName: `${r.client_first} ${r.client_last}`,
      vehicleName: `${r.vehicle_make} ${r.vehicle_model} (${r.vehicle_plate})`,
      mechanicName: `${r.mech_first} ${r.mech_last}`,
      serviceName: r.svc_name,

      mechanic: {
        id: r.mech_id,
        firstName: r.mech_first,
        lastName: r.mech_last,
        specializationId: r.mech_specId,
        specializationName: r.mech_specName,
      },
      service: {
        id: r.svc_id,
        name: r.svc_name,
        durationMinutes: r.svc_duration,
        specializationId: r.svc_specId,
        specializationName: r.svc_specName,
      },
    });

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching appointment:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// CREATE appointment
export const createAppointment = async (req, res) => {
  const { clientId, vehicleId, mechanicId, serviceId, startTime, notes } = req.body;

  try {
    const [[service]] = await db.query(
      "SELECT durationMinutes, specializationId FROM services WHERE id = ?",
      [serviceId]
    );
    if (!service) return res.status(400).json({ error: "Invalid service" });

    const [[mechanic]] = await db.query(
      "SELECT specializationId FROM mechanics WHERE id = ?",
      [mechanicId]
    );
    if (!mechanic) return res.status(400).json({ error: "Invalid mechanic" });

    if (mechanic.specializationId !== service.specializationId) {
      return res.status(400).json({ error: "Specialization mismatch" });
    }

    const durationMinutes = service.durationMinutes;

    if (!isWithinWorkingHours(startTime)) {
      return res.status(400).json({ error: "Outside working hours" });
    }

    const conflict = await mechanicHasConflict(mechanicId, startTime, durationMinutes);
    if (conflict) {
      return res.status(400).json({ error: "Mechanic already booked" });
    }

    const [result] = await db.query(
      `
      INSERT INTO appointments 
      (clientId, vehicleId, mechanicId, serviceId, startTime, durationMinutes, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
      [clientId, vehicleId, mechanicId, serviceId, startTime, durationMinutes, notes]
    );

    res.json({
      id: result.insertId,
      clientId,
      vehicleId,
      mechanicId,
      serviceId,
      startTime,
      endTime: new Date(new Date(startTime).getTime() + durationMinutes * 60000),
      durationMinutes,
      notes,
    });
  } catch (error) {
    console.error("Error creating appointment:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// UPDATE appointment
export const updateAppointment = async (req, res) => {
  const { clientId, vehicleId, mechanicId, serviceId, startTime, notes } = req.body;

  try {
    const [[service]] = await db.query(
      "SELECT durationMinutes, specializationId FROM services WHERE id = ?",
      [serviceId]
    );
    if (!service) return res.status(400).json({ error: "Invalid service" });

    const [[mechanic]] = await db.query(
      "SELECT specializationId FROM mechanics WHERE id = ?",
      [mechanicId]
    );
    if (!mechanic) return res.status(400).json({ error: "Invalid mechanic" });

    if (mechanic.specializationId !== service.specializationId) {
      return res.status(400).json({ error: "Specialization mismatch" });
    }

    const durationMinutes = service.durationMinutes;

    if (!isWithinWorkingHours(startTime)) {
      return res.status(400).json({ error: "Outside working hours" });
    }

    const conflict = await mechanicHasConflict(
      mechanicId,
      startTime,
      durationMinutes,
      req.params.id
    );
    if (conflict) {
      return res.status(400).json({ error: "Mechanic already booked" });
    }

    const [result] = await db.query(
      `
      UPDATE appointments
      SET clientId = ?, vehicleId = ?, mechanicId = ?, serviceId = ?, 
          startTime = ?, durationMinutes = ?, notes = ?
      WHERE id = ?
    `,
      [
        clientId,
        vehicleId,
        mechanicId,
        serviceId,
        startTime,
        durationMinutes,
        notes,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Appointment not found" });

    res.json({ message: "Appointment updated successfully" });
  } catch (error) {
    console.error("Error updating appointment:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE appointment
export const deleteAppointment = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM appointments WHERE id = ?", [req.params.id]);

    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Appointment not found" });

    res.json({ message: "Appointment deleted successfully" });
  } catch (error) {
    console.error("Error deleting appointment:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET available time slots
export const getAvailableSlots = async (req, res) => {
  try {
    const { mechanicId, date, duration } = req.query;
    if (!mechanicId || !date || !duration) {
      return res.status(400).json({ error: "Missing mechanicId, date, or duration" });
    }

    const startHour = 8;
    const endHour = 15;
    const stepMinutes = 30;
    const slots = [];

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += stepMinutes) {
        const start = `${date} ${hour.toString().padStart(2, "0")}:${minute
          .toString()
          .padStart(2, "0")}:00`;

        const [rows] = await db.query(
          `
          SELECT id, startTime, durationMinutes
          FROM appointments
          WHERE mechanicId = ?
            AND DATE(startTime) = DATE(?)
            AND (
              ? < DATE_ADD(startTime, INTERVAL durationMinutes MINUTE)
              AND DATE_ADD(?, INTERVAL ? MINUTE) > startTime
            )
        `,  
          [mechanicId, start, start, start, Number(duration)]
        );

        if (rows.length === 0) slots.push(start);
      }
    }

    res.json(slots);
  } catch (error) {
    console.error("Error fetching available slots:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};