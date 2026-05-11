// Appointment create/edit form
import { useState, useEffect } from "react";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Button from "../../components/Button";

import { getClients } from "../../api/clients";
import { getVehicles } from "../../api/vehicles";
import { getMechanics } from "../../api/mechanics";
import { getServices } from "../../api/services";
import { getSpecializations } from "../../api/specializations";
import axios from "../../api/axios";

export default function AppointmentForm({ initialData = {}, onSubmit }) {
  // Base lists
  const [clients, setClients] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [services, setServices] = useState([]);
  const [specializations, setSpecializations] = useState([]);

  // Filtered lists
  const [filteredMechanics, setFilteredMechanics] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);

  // Message box
  const [message, setMessage] = useState({ type: "", text: "" });

  // Form state
  const [form, setForm] = useState({
    clientId: initialData.clientId || "",
    vehicleId: initialData.vehicleId || "",
    specializationId: initialData.specializationId || "",
    mechanicId: initialData.mechanicId || "",
    serviceId: initialData.serviceId || "",
    startTime: initialData.startTime || "",
    notes: initialData.notes || "",
  });

  // Update form field
  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // Load base data
  useEffect(() => {
    const load = async () => {
      try {
        const [c, m, s, sp] = await Promise.all([
          getClients(),
          getMechanics(),
          getServices(),
          getSpecializations(),
        ]);

        setClients(c || []);
        setMechanics(m || []);
        setServices(s || []);
        setSpecializations(sp || []);
      } catch {
        setClients([]);
        setMechanics([]);
        setServices([]);
        setSpecializations([]);
      }
    };

    load();
  }, []);

  // Load vehicles when client changes
  useEffect(() => {
    if (!form.clientId) {
      setVehicles([]);
      handleChange("vehicleId", "");
      return;
    }

    const loadVehicles = async () => {
      try {
        const data = await getVehicles({ clientId: form.clientId });
        setVehicles(data || []);
      } catch {
        setVehicles([]);
      }
    };

    loadVehicles();
    handleChange("vehicleId", "");
  }, [form.clientId]);

  // Filter mechanics by specialization
  useEffect(() => {
    if (!form.specializationId) {
      setFilteredMechanics(mechanics);
      return;
    }

    setFilteredMechanics(
      mechanics.filter(
        (m) => m.specializationId === Number(form.specializationId)
      )
    );
  }, [form.specializationId, mechanics]);

  // Filter services by specialization
  useEffect(() => {
    if (!form.specializationId) {
      setFilteredServices(services);
      return;
    }

    setFilteredServices(
      services.filter(
        (s) => s.specializationId === Number(form.specializationId)
      )
    );
  }, [form.specializationId, services]);

  // Load available time slots
  useEffect(() => {
    const loadSlots = async () => {
      if (!form.mechanicId || !form.serviceId || !form.startTime) return;

      const service = services.find((s) => s.id === Number(form.serviceId));
      if (!service) return;

      const dateOnly = form.startTime.split("T")[0];
      const duration = service.durationMinutes;

      try {
        const res = await axios.get("/appointments/available", {
          params: {
            mechanicId: form.mechanicId,
            date: dateOnly,
            duration,
          },
        });

        setTimeSlots(res.data.map((t) => t.replace(" ", "T")));
      } catch {
        setTimeSlots([]);
      }
    };

    loadSlots();
  }, [form.mechanicId, form.serviceId, form.startTime, services]);

  // Extract available hours/minutes
  const availableHours = [...new Set(timeSlots.map((t) => t.split("T")[1]?.split(":")[0]).filter(Boolean))];
  const availableMinutes = [...new Set(timeSlots.map((t) => t.split("T")[1]?.split(":")[1]).filter(Boolean))];

  // Update hour/minute
  const handleHourMinuteChange = (hour, minute) => {
    const date = form.startTime.split("T")[0] || "";
    if (!date) return;

    handleChange("startTime", `${date}T${hour}:${minute}:00`);
  };

  // Save appointment
  const handleSave = async () => {
    if (
      !form.clientId ||
      !form.vehicleId ||
      !form.mechanicId ||
      !form.serviceId ||
      !form.startTime
    ) {
      setMessage({ type: "error", text: "Please fill in all required fields." });
      return;
    }

    // Convert to MySQL datetime
    const mysqlSafeDate = new Date(form.startTime)
      .toLocaleString("sv-SE")
      .replace(",", "");

    const payload = {
      ...form,
      startTime: mysqlSafeDate,
      status: "scheduled",
    };

    try {
      await onSubmit(payload);

      setMessage({
        type: "success",
        text: "Appointment created successfully.",
      });
    } catch (err) {
      setMessage({
        type: "error",
        text: err?.response?.data?.message || "Selected date/time is not available.",
      });
    }
  };

  return (
    <div className="flex flex-col gap-4">

      {/* Message box */}
      {message.text && (
        <div
          className={`p-3 rounded ${
            message.type === "error"
              ? "bg-red-100 text-red-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Client */}
      <Select
        label="Client"
        value={form.clientId}
        onChange={(e) => handleChange("clientId", e.target.value)}
        options={clients.map((c) => ({
          value: c.id,
          label: `${c.firstName} ${c.lastName}`,
        }))}
      />

      {/* Vehicle */}
      <Select
        label="Vehicle"
        value={form.vehicleId}
        onChange={(e) => handleChange("vehicleId", e.target.value)}
        options={vehicles
          .filter((v) => v.clientId === Number(form.clientId))
          .map((v) => ({
            value: v.id,
            label: `${v.make} ${v.model} (${v.licensePlate})`,
          }))}
      />

      {/* Specialization */}
      <Select
        label="Specialization"
        value={form.specializationId}
        onChange={(e) => handleChange("specializationId", e.target.value)}
        options={specializations.map((sp) => ({
          value: sp.id,
          label: sp.name,
        }))}
      />

      {/* Mechanic */}
      <Select
        label="Mechanic"
        value={form.mechanicId}
        onChange={(e) => handleChange("mechanicId", e.target.value)}
        options={filteredMechanics.map((m) => ({
          value: m.id,
          label: `${m.firstName} ${m.lastName}`,
        }))}
      />

      {/* Service */}
      <Select
        label="Service"
        value={form.serviceId}
        onChange={(e) => handleChange("serviceId", e.target.value)}
        options={filteredServices.map((s) => ({
          value: s.id,
          label: `${s.name} (${s.durationMinutes} min)`,
        }))}
      />

      {/* Date */}
      <Input
        type="date"
        label="Date"
        value={form.startTime ? form.startTime.split("T")[0] : ""}
        onChange={(e) => {
          const date = e.target.value;
          const time = form.startTime.split("T")[1] || "00:00:00";
          handleChange("startTime", `${date}T${time}`);
        }}
      />

      {/* Hour + Minute */}
      <div className="flex gap-4">
        <Select
          label="Hour"
          value={form.startTime ? form.startTime.split("T")[1]?.split(":")[0] : ""}
          onChange={(e) => {
            const hour = e.target.value;
            const minute = form.startTime.split("T")[1]?.split(":")[1] || "00";
            handleHourMinuteChange(hour, minute);
          }}
          options={availableHours.map((h) => ({ value: h, label: h }))}
        />

        <Select
          label="Minutes"
          value={form.startTime ? form.startTime.split("T")[1]?.split(":")[1] : ""}
          onChange={(e) => {
            const minute = e.target.value;
            const hour = form.startTime.split("T")[1]?.split(":")[0] || "00";
            handleHourMinuteChange(hour, minute);
          }}
          options={availableMinutes.map((m) => ({ value: m, label: m }))}
        />
      </div>

      {/* Notes */}
      <Input
        label="Notes"
        value={form.notes}
        onChange={(e) => handleChange("notes", e.target.value)}
      />

      {/* Submit */}
      <Button variant="primary" onClick={handleSave}>
        Save
      </Button>
    </div>
  );
}