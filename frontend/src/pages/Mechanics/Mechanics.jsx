// Mechanics management page
import { useEffect, useState } from "react";
import PageContainer from "../../components/PageContainer";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import Input from "../../components/Input";
import Toolbar from "../../components/Toolbar";
import Select from "../../components/Select";
import MechanicForm from "./MechanicForm";

import {
  getMechanics,
  createMechanic,
  updateMechanic,
  deleteMechanic,
} from "../../api/mechanics";

export default function Mechanics() {
  // Base data
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedMechanic, setSelectedMechanic] = useState(null);

  // Sorting state
  const [sort, setSort] = useState("az");

  // Load mechanics on mount
  useEffect(() => {
    loadMechanics();
  }, []);

  // Fetch mechanics
  const loadMechanics = async () => {
    try {
      const data = await getMechanics();
      setMechanics(Array.isArray(data) ? data : []);
    } catch {
      setMechanics([]);
    } finally {
      setLoading(false);
    }
  };

  // Open modal for creating
  const openCreateModal = () => {
    setIsEditing(false);
    setSelectedMechanic({
      firstName: "",
      lastName: "",
      specializationId: "",
    });
    setOpen(true);
  };

  // Open modal for editing
  const openEditModal = (m) => {
    setIsEditing(true);
    setSelectedMechanic({
      id: m.id,
      firstName: m.firstName,
      lastName: m.lastName,
      specializationId: m.specializationId,
    });
    setOpen(true);
  };

  // Save mechanic (create or update)
  const handleSave = async (form) => {
    try {
      if (isEditing) {
        await updateMechanic(selectedMechanic.id, form);
      } else {
        await createMechanic(form);
      }

      setOpen(false);
      loadMechanics();
    } catch {}
  };

  // Delete mechanic
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this mechanic")) return;

    try {
      await deleteMechanic(id);
      loadMechanics();
    } catch {}
  };

  // Sorting mechanics
  const sorted = [...mechanics].sort((a, b) => {
    const nameA = `${a.lastName} ${a.firstName}`.toLowerCase();
    const nameB = `${b.lastName} ${b.firstName}`.toLowerCase();

    if (sort === "az") return nameA.localeCompare(nameB);
    if (sort === "za") return nameB.localeCompare(nameA);

    return 0;
  });

  // Table columns
  const columns = [
    { key: "name", label: "Name" },
    { key: "specializationName", label: "Specialization" },
    { key: "actions", label: "Actions", className: "text-center w-[120px]" },
  ];

  // Table rows
  const tableData = sorted.map((m) => ({
    id: m.id,

    // Display name as LastName FirstName
    name: `${m.lastName} ${m.firstName}`,
    specializationName: m.specializationName || "-",

    actions: (
      <div className="flex gap-2 justify-center">
        <Button size="sm" variant="secondary" onClick={() => openEditModal(m)}>
          Edit
        </Button>
        <Button size="sm" variant="danger" onClick={() => handleDelete(m.id)}>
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
            Add Mechanic
          </Button>
        }
        className="mb-4"
      />

      {/* Table */}
      <Card padding="lg">
        {loading ? (
          <div className="text-[var(--text-muted)]">Loading mechanics...</div>
        ) : (
          <Table columns={columns} data={tableData} />
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={isEditing ? "Edit Mechanic" : "Add Mechanic"}
        width="max-w-3xl"
      >
        {selectedMechanic && (
          <MechanicForm initialData={selectedMechanic} onSubmit={handleSave} />
        )}
      </Modal>
    </PageContainer>
  );
}