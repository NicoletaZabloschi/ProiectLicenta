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
  const [clients, setClients] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [services, setServices] = useState([]);
  const [specializations, setSpecializations] = useState([]);

  const [filteredMechanics, setFilteredMechanics] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);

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

        setClients(Array.isArray(c) ? c : []);
        setMechanics(Array.isArray(m) ? m : []);
        setServices(Array.isArray(s) ? s : []);
        setSpecializations(Array.isArray(sp) ? sp : []);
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
      return;
    }

    const loadVehicles = async () => {
      try {
        const data = await getVehicles({ clientId: form.clientId });
        setVehicles(Array.isArray(data) ? data : []);
      } catch {
        setVehicles([]);
      }
    };

    loadVehicles();
  }, [form.clientId]);

  // Filter mechanics by specialization
  useEffect(() => {
    if (!form.specializationId) {
      setFilteredMechanics(mechanics);
      return;
    }

    const filtered = mechanics.filter(
      (m) => m.specializationId === Number(form.specializationId)
    );

    setFilteredMechanics(filtered);
  }, [form.specializationId, mechanics]);

  // Filter services by specialization
  useEffect(() => {
    if (!form.specializationId) {
      setFilteredServices(services);
      return;
    }

    const filtered = services.filter(
      (s) => s.specializationId === Number(form.specializationId)
    );

    setFilteredServices(filtered);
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

        const isoSlots = res.data.map((t) => t.replace(" ", "T"));
        setTimeSlots(isoSlots);
      } catch {
        setTimeSlots([]);
      }
    };

    loadSlots();
  }, [form.mechanicId, form.serviceId, form.startTime, services]);

  // Extract available hours/minutes
  const availableHours = [
    ...new Set(
      timeSlots
        .map((t) => t.split("T")[1]?.split(":")[0])
        .filter(Boolean)
    ),
  ];

  const availableMinutes = [
    ...new Set(
      timeSlots
        .map((t) => t.split("T")[1]?.split(":")[1])
        .filter(Boolean)
    ),
  ];

  // Update hour/minute
  const handleHourMinuteChange = (hour, minute) => {
    const date = form.startTime.split("T")[0] || "";
    if (!date) return;

    const newTime = `${date}T${hour}:${minute}:00`;
    handleChange("startTime", newTime);
  };

  // Save
  const handleSave = () => {
    if (
      !form.clientId ||
      !form.vehicleId ||
      !form.mechanicId ||
      !form.serviceId ||
      !form.startTime
    ) {
      console.error("Missing required fields", form);
      return;
    }

    const payload = {
      ...form,
      startTime: form.startTime.replace("T", " "),
      status: "scheduled",
    };

    onSubmit(payload);
  };

  return (
    <div className="flex flex-col gap-4">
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
        options={vehicles.map((v) => ({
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