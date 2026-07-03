// Appointments management page
import { useEffect, useState } from "react";
import PageContainer from "../../components/PageContainer";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import Toolbar from "../../components/Toolbar";
import Select from "../../components/Select";

import AppointmentForm from "./AppointmentForm";

import {
  getAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} from "../../api/appointments";

import { getClients } from "../../api/clients";
import { getVehicles } from "../../api/vehicles";
import { getMechanics } from "../../api/mechanics";
import { getServices } from "../../api/services";

export default function Appointments() {
  // Base data
  const [appointments, setAppointments] = useState([]);
  const [clients, setClients] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [services, setServices] = useState([]);

  // UI state
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  // Month filter
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Load all data
  useEffect(() => {
    loadAll();
  }, []);

  // Fetch all lists
  const loadAll = async () => {
    try {
      const [a, c, v, m, s] = await Promise.all([
        getAppointments(),
        getClients(),
        getVehicles(),
        getMechanics(),
        getServices(),
      ]);

      setAppointments(Array.isArray(a) ? a : []);
      setClients(Array.isArray(c) ? c : []);
      setVehicles(Array.isArray(v) ? v : []);
      setMechanics(Array.isArray(m) ? m : []);
      setServices(Array.isArray(s) ? s : []);
    } catch {
      // Silent fail
    } finally {
      setLoading(false);
    }
  };

  // Open modal for creating
  const openCreateModal = () => {
    setIsEditing(false);
    setSelectedAppointment(null);
    setOpen(true);
  };

  // Open modal for editing
  const openEditModal = (appt) => {
    setIsEditing(true);
    setSelectedAppointment(appt);
    setOpen(true);
  };

  // Save appointment
  const handleSave = async (form) => {
    try {
      if (isEditing) {
        await updateAppointment(selectedAppointment.id, form);
      } else {
        await createAppointment(form);
      }

      setOpen(false);
      loadAll();
    } catch {
      // Silent fail
    }
  };

  // Delete appointment
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this appointment")) return;

    try {
      await deleteAppointment(id);
      loadAll();
    } catch {
      // Silent fail
    }
  };

  // Month range
  const monthStart = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1
  );

  const monthEnd = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0
  );

  // Filter appointments by month (no timezone issues)
  const filtered = appointments.filter((a) => {
    const [d] = a.startTime.split(" ");
    const [year, month, day] = d.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date >= monthStart && date <= monthEnd;
  });

  // Table columns
  const columns = [
    { key: "client", label: "Client" },
    { key: "vehicle", label: "Vehicle" },
    { key: "mechanic", label: "Mechanic" },
    { key: "service", label: "Service" },
    { key: "appointmentDate", label: "Date" },
    { key: "actions", label: "Actions", className: "text-center w-[120px]" },
  ];

  // Transform appointments into table rows
  const tableData = filtered.map((a) => {
    const client = clients.find((c) => c.id === a.clientId);
    const vehicle = vehicles.find((v) => v.id === a.vehicleId);
    const mechanic = mechanics.find((m) => m.id === a.mechanicId);
    const service = services.find((s) => s.id === a.serviceId);

    const [d, t] = a.startTime.split(" ");
    const [year, month, day] = d.split("-");
    const [hour, minute] = t.split(":");

    const formattedDate = `${day}.${month}.${year} ${hour}:${minute}`;

    return {
      id: a.id,

      // Display client name as LastName FirstName
      client: client
        ? `${client.lastName} ${client.firstName}`
        : "Unknown Client",

      // Vehicle summary
      vehicle: vehicle
        ? `${vehicle.make} ${vehicle.model} (${vehicle.licensePlate})`
        : "Unknown Vehicle",

      // Display mechanic name as LastName FirstName
      mechanic: mechanic
        ? `${mechanic.lastName} ${mechanic.firstName}`
        : "Unknown Mechanic",

      // Service name
      service: service ? service.name : "Unknown Service",

      // Localized date formatting
      appointmentDate: formattedDate,

      // Row actions
      actions: (
        <div className="flex gap-2 justify-center">
          <Button size="sm" variant="secondary" onClick={() => openEditModal(a)}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(a.id)}>
            Delete
          </Button>
        </div>
      ),
    };
  });

  return (
    <PageContainer>
      {/* Toolbar */}
      <Toolbar
        left={
          <div className="flex items-center gap-3">
            {/* Month selector */}
            <Select
              size="sm"
              value={currentMonth.getMonth()}
              onChange={(e) =>
                setCurrentMonth(
                  new Date(
                    currentMonth.getFullYear(),
                    Number(e.target.value),
                    1
                  )
                )
              }
              options={Array.from({ length: 12 }).map((_, i) => ({
                value: i,
                label: new Date(2026, i, 1).toLocaleString("en-US", {
                  month: "long",
                }),
              }))}
            />
          </div>
        }
        right={
          <Button variant="primary" onClick={openCreateModal}>
            Add Appointment
          </Button>
        }
      />

      {/* Table */}
      <Card padding="lg">
        {loading ? (
          <div className="text-[var(--text-muted)]">Loading appointments...</div>
        ) : (
          <Table columns={columns} data={tableData} />
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={isEditing ? "Edit Appointment" : "Add Appointment"}
        width="max-w-3xl"
      >
        <AppointmentForm
          initialData={selectedAppointment || {}}
          onSubmit={handleSave}
          clients={clients}
          vehicles={vehicles}
          mechanics={mechanics}
          services={services}
        />
      </Modal>
    </PageContainer>
  );
}