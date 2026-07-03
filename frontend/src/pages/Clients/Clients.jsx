// Clients management page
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
  getClients,
  createClient,
  updateClient,
  deleteClient,
} from "../../api/clients";

export default function Clients() {
  // Base data
  const [clients, setClients] = useState([]); 
  const [loading, setLoading] = useState(true);

  // Modal state
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // Form state
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
  });

  // Sorting state
  const [sort, setSort] = useState("az");

  // Load clients on mount
  useEffect(() => {
    loadClients();
  }, []);

  // Fetch clients
  const loadClients = async () => {
    try {
      const data = await getClients();
      setClients(Array.isArray(data) ? data : []);
    } catch {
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
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
    });
    setOpen(true);
  };

  // Open modal for editing
  const openEditModal = (c) => {
    setIsEditing(true);
    setSelectedId(c.id);
    setForm({
      firstName: c.firstName ?? "",
      lastName: c.lastName ?? "",
      phone: c.phone ?? "",
      email: c.email ?? "",
    });
    setOpen(true);
  };

  // Save client (create or update)
  const handleSave = async () => {
    try {
      if (isEditing) {
        await updateClient(selectedId, form);
      } else {
        await createClient(form);
      }

      setOpen(false);
      loadClients();
    } catch {}
  };

  // Delete client
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this client")) return;

    try {
      await deleteClient(id);
      loadClients();
    } catch {}
  };

  // Sorting logic
  const sorted = [...clients].sort((a, b) => {
    const nameA = `${a.lastName} ${a.firstName}`.toLowerCase();
    const nameB = `${b.lastName} ${b.firstName}`.toLowerCase();

    if (sort === "az") return nameA.localeCompare(nameB);
    if (sort === "za") return nameB.localeCompare(nameA);

    return 0;
  });

  // Table columns
  const columns = [
    { key: "name", label: "Name" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "actions", label: "Actions", className: "text-center w-[120px]" },
  ];

  // Table rows
  const tableData = sorted.map((c) => ({
    id: c.id,

    // Display name as LastName FirstName
    name: `${c.lastName} ${c.firstName}`,
    phone: c.phone || "-",
    email: c.email || "-",

    actions: (
      <div className="flex gap-2 justify-center">
        <Button size="sm" variant="secondary" onClick={() => openEditModal(c)}>
          Edit
        </Button>
        <Button size="sm" variant="danger" onClick={() => handleDelete(c.id)}>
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
              { value: "az", label: "Name: A -> Z" },
              { value: "za", label: "Name: Z -> A" },
            ]}
          />
        }
        right={
          <Button variant="primary" onClick={openCreateModal}>
            Add Client
          </Button>
        }
        className="mb-4"
      />

      {/* Table */}
      <Card padding="lg">
        {loading ? (
          <div className="text-[var(--text-muted)]">Loading clients...</div>
        ) : (
          <Table columns={columns} data={tableData} />
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={isEditing ? "Edit Client" : "Add Client"}
      >
        <div className="flex flex-col gap-4">
          <Input
            label="First Name"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
          />

          <Input
            label="Last Name"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
          />

          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />

          <Input
            label="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <Button variant="primary" onClick={handleSave}>
            {isEditing ? "Update" : "Save"}
          </Button>
        </div>
      </Modal>
    </PageContainer>
  );
}