// Service list table
import Table from "../../components/Table";
import Button from "../../components/Button";

export default function ServiceList({ services, loading, onEdit, onDelete }) {
  // Table columns
  const columns = [
    { key: "name", label: "Name" },
    { key: "description", label: "Description" },
    { key: "price", label: "Price" },
    { key: "durationMinutes", label: "Duration" },
    { key: "actions", label: "Actions", className: "text-center w-[120px]" },
  ];

  // Table rows
  const data = services.map((s) => ({
    name: s.name,
    description: s.description || "-",
    price: `${s.price} RON`,
    durationMinutes: `${s.durationMinutes} min`,
    actions: (
      <div className="flex gap-2 justify-center">
        <Button size="sm" variant="secondary" onClick={() => onEdit(s)}>
          Edit
        </Button>
        <Button size="sm" variant="danger" onClick={() => onDelete(s)}>
          Delete
        </Button>
      </div>
    ),
  }));

  // Render table
  return <Table loading={loading} columns={columns} data={data} />;
}