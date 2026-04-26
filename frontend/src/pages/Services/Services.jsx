// Services management page
import { useEffect, useState } from "react";
import PageContainer from "../../components/PageContainer";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import Input from "../../components/Input";
import Toolbar from "../../components/Toolbar";
import Select from "../../components/Select";

import {
  getServices,
  createService,
  updateService,
  deleteService,
} from "../../api/services";

export default function Services() {
  const [services, setServices] = useState([]);   // All services
  const [loading, setLoading] = useState(true);   // Page loading

  const [open, setOpen] = useState(false);        // Modal open state
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    durationMinutes: "",
  });

  const [sort, setSort] = useState("az");         // Sorting filter

  // Load services
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await getServices();
      setServices(Array.isArray(data) ? data : []);
    } catch {
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  // Open modal for creating
  const openCreateModal = () => {
    setIsEditing(false);
    setSelectedId(null);
    setForm({
      name: "",
      description: "",
      price: "",
      durationMinutes: "",
    });
    setOpen(true);
  };

  // Open modal for editing
  const openEditModal = (s) => {
    setIsEditing(true);
    setSelectedId(s.id);
    setForm({
      name: s.name ?? "",
      description: s.description ?? "",
      price: s.price ?? "",
      durationMinutes: s.durationMinutes ?? "",
    });
    setOpen(true);
  };

  // Save (create or update)
  const handleSave = async () => {
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        durationMinutes: Number(form.durationMinutes),
      };

      if (isEditing) {
        await updateService(selectedId, payload);
      } else {
        await createService(payload);
      }

      setOpen(false);
      loadData();
    } catch {
      // Silent fail — could add toast later
    }
  };

  // Delete service
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this service")) return;

    try {
      await deleteService(id);
      loadData();
    } catch {
      // Silent fail — could add toast later
    }
  };

  // Sorting services
  const sorted = [...services].sort((a, b) => {
    const nameA = a.name.toLowerCase();
    const nameB = b.name.toLowerCase();

    if (sort === "az") return nameA.localeCompare(nameB);          // A → Z
    if (sort === "za") return nameB.localeCompare(nameA);          // Z → A
    if (sort === "low") return a.price - b.price;                  // Price low → high
    if (sort === "high") return b.price - a.price;                 // Price high → low

    return 0;
  });

  // Table columns
  const columns = [
    { key: "name", label: "Name" },
    { key: "price", label: "Price" },
    { key: "durationMinutes", label: "Duration" },
    { key: "description", label: "Description" },
    { key: "actions", label: "Actions", className: "text-center w-[120px]" },
  ];

  // Table rows
  const tableData = sorted.map((s) => ({
    id: s.id,
    name: s.name,
    price: `${s.price} RON`,
    durationMinutes: `${s.durationMinutes} min`,
    description: s.description || "-",
    actions: (
      <div className="flex gap-2 justify-center">
        <Button size="sm" variant="secondary" onClick={() => openEditModal(s)}>
          Edit
        </Button>
        <Button size="sm" variant="danger" onClick={() => handleDelete(s.id)}>
          Delete
        </Button>
      </div>
    ),
  }));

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
              { value: "low", label: "Price: Low to High" },
              { value: "high", label: "Price: High to Low" },
            ]}
          />
        }
        right={
          <Button variant="primary" onClick={openCreateModal}>
            Add Service
          </Button>
        }
        className="mb-4"
      />

      {/* Table */}
      <Card padding="lg">
        {loading ? (
          <div className="text-[var(--text-muted)]">Loading services...</div>
        ) : (
          <Table columns={columns} data={tableData} />
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={isEditing ? "Edit Service" : "Add Service"}
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <Input
            label="Price (RON)"
            type="number"
            value={form.price}
            onChange={(e) =>
              setForm({
                ...form,
                price: e.target.value === "" ? "" : Number(e.target.value),
              })
            }
          />

          <Input
            label="Duration (minutes)"
            type="number"
            value={form.durationMinutes}
            onChange={(e) =>
              setForm({
                ...form,
                durationMinutes:
                  e.target.value === "" ? "" : Number(e.target.value),
              })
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