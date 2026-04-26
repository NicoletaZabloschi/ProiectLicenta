// Vehicles management page
import { useEffect, useState } from "react";
import PageContainer from "../../components/PageContainer";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Toolbar from "../../components/Toolbar";

import { getClients } from "../../api/clients";
import {
  getVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from "../../api/vehicles";

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);   // All vehicles
  const [clients, setClients] = useState([]);     // All clients
  const [loading, setLoading] = useState(true);   // Page loading

  const [open, setOpen] = useState(false);        // Modal open state
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [form, setForm] = useState({
    clientId: "",
    make: "",
    model: "",
    year: "",
    licensePlate: "",
  });

  const [sort, setSort] = useState("az");         // Sorting filter

  // Load vehicles + clients
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [vehiclesData, clientsData] = await Promise.all([
        getVehicles(),
        getClients(),
      ]);

      setVehicles(Array.isArray(vehiclesData) ? vehiclesData : []);
      setClients(Array.isArray(clientsData) ? clientsData : []);
    } catch {
      setVehicles([]);
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  // Open modal for creating
  const openCreateModal = () => {
    setIsEditing(false);
    setSelectedId(null);
    setForm({
      clientId: "",
      make: "",
      model: "",
      year: "",
      licensePlate: "",
    });
    setOpen(true);
  };

  // Open modal for editing
  const openEditModal = (v) => {
    setIsEditing(true);
    setSelectedId(v.id);
    setForm({
      clientId: v.clientId ?? "",
      make: v.make ?? "",
      model: v.model ?? "",
      year: v.year ?? "",
      licensePlate: v.licensePlate ?? "",
    });
    setOpen(true);
  };

  // Save (create or update)
  const handleSave = async () => {
    try {
      const payload = {
        clientId: Number(form.clientId),
        make: form.make,
        model: form.model,
        year: form.year ? Number(form.year) : null,
        licensePlate: form.licensePlate,
      };

      if (isEditing) {
        await updateVehicle(selectedId, payload);
      } else {
        await createVehicle(payload);
      }

      setOpen(false);
      loadData();
    } catch {}
  };

  // Delete vehicle
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this vehicle")) return;

    try {
      await deleteVehicle(id);
      loadData();
    } catch {}
  };

  // Sorting vehicles (SAFE)
  const sorted = [...vehicles].sort((a, b) => {
    const nameA = `${a.make} ${a.model}`.toLowerCase();
    const nameB = `${b.make} ${b.model}`.toLowerCase();

    if (sort === "az") return nameA.localeCompare(nameB);       // A → Z
    if (sort === "za") return nameB.localeCompare(nameA);       // Z → A

    const dateA = new Date(a.createdAt || 0);
    const dateB = new Date(b.createdAt || 0);

    if (sort === "new") return dateB - dateA;                   // Newest
    if (sort === "old") return dateA - dateB;                   // Oldest

    return 0;
  });

  // Table columns
  const columns = [
    { key: "client", label: "Client" },
    { key: "make", label: "Make" },
    { key: "model", label: "Model" },
    { key: "year", label: "Year" },
    { key: "licensePlate", label: "Plate" },
    { key: "actions", label: "Actions", className: "text-center w-[120px]" },
  ];

  // Table rows
  const tableData = sorted.map((v) => {
    const client = clients.find((c) => c.id === Number(v.clientId));

    return {
      id: v.id,
      client: client ? `${client.firstName} ${client.lastName}` : "Unknown",
      make: v.make,
      model: v.model,
      year: v.year || "-",
      licensePlate: v.licensePlate || "-",
      actions: (
        <div className="flex gap-2 justify-center">
          <Button size="sm" variant="secondary" onClick={() => openEditModal(v)}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(v.id)}>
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
          <Select
            size="lg"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            options={[
              { value: "az", label: "A to Z" },
              { value: "za", label: "Z to A" },
              { value: "new", label: "Newest" },
              { value: "old", label: "Oldest" },
            ]}
          />
        }
        right={
          <Button variant="primary" onClick={openCreateModal}>
            Add Vehicle
          </Button>
        }
        className="mb-4"
      />

      {/* Table */}
      <Card padding="lg">
        {loading ? (
          <div className="text-[var(--text-muted)]">Loading vehicles...</div>
        ) : (
          <Table columns={columns} data={tableData} />
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={isEditing ? "Edit Vehicle" : "Add Vehicle"}
      >
        <div className="flex flex-col gap-4">
          <Select
            label="Client"
            value={form.clientId}
            onChange={(e) =>
              setForm({ ...form, clientId: Number(e.target.value) })
            }
            options={clients.map((c) => ({
              value: c.id,
              label: `${c.firstName} ${c.lastName}`,
            }))}
          />

          <Input
            label="Make"
            value={form.make}
            onChange={(e) => setForm({ ...form, make: e.target.value })}
          />

          <Input
            label="Model"
            value={form.model}
            onChange={(e) => setForm({ ...form, model: e.target.value })}
          />

          <Input
            label="Year"
            type="number"
            value={form.year}
            onChange={(e) => setForm({ ...form, year: e.target.value })}
          />

          <Input
            label="License Plate"
            value={form.licensePlate}
            onChange={(e) =>
              setForm({ ...form, licensePlate: e.target.value })
            }
          />

          <Button variant="primary" onClick={handleSave}>
            {isEditing ? "Update" : "Save"}
          </Button>
        </div>
      </Modal>
    </PageContainer>
  );
}