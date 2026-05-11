// Client list table
import Table from "../../components/Table";
import Button from "../../components/Button";

export default function ClientList({ clients, loading, onEdit, onDelete }) {
  // Table columns
  const columns = [
    { key: "name", label: "Name" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "actions", label: "Actions", className: "text-center w-[120px]" },
  ];

  // Table rows
  const data = clients.map((c) => ({
    name: `${c.firstName} ${c.lastName}`,
    phone: c.phone || "-",
    email: c.email || "-",
    actions: (
      <div className="flex gap-2 justify-center">
        <Button size="sm" variant="secondary" onClick={() => onEdit(c)}>
          Edit
        </Button>
        <Button size="sm" variant="danger" onClick={() => onDelete(c)}>
          Delete
        </Button>
      </div>
    ),
  }));

  // Render table
  return <Table loading={loading} columns={columns} data={data} />;
}