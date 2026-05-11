// Mechanic list table
import Table from "../../components/Table";
import Button from "../../components/Button";

export default function MechanicList({ mechanics, loading, onEdit, onDelete }) {
  // Table columns
  const columns = [
    { key: "name", label: "Name" },
    { key: "specializationName", label: "Specialization" },
    { key: "actions", label: "Actions", className: "text-center w-[120px]" },
  ];

  // Table rows
  const data = mechanics.map((m) => ({
    name: `${m.firstName} ${m.lastName}`,
    specializationName: m.specializationName || "-",
    actions: (
      <div className="flex gap-2 justify-center">
        <Button size="sm" variant="secondary" onClick={() => onEdit(m)}>
          Edit
        </Button>
        <Button size="sm" variant="danger" onClick={() => onDelete(m)}>
          Delete
        </Button>
      </div>
    ),
  }));

  // Render table
  return <Table loading={loading} columns={columns} data={data} />;
}