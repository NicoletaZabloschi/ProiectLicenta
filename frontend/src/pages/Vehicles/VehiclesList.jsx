// Vehicle list table
import Table from "../../components/Table";
import Button from "../../components/Button";

export default function VehicleList({
  vehicles,
  clients,
  loading,
  onEdit,
  onDelete,
}) {
  // Resolve client name
  const getClientName = (id) => {
    const c = clients.find((x) => x.id === id);
    return c ? `${c.firstName} ${c.lastName}` : "Unknown";
  };

  // Table columns
  const columns = [
    { key: "client", label: "Client" },
    { key: "make", label: "Make" },
    { key: "model", label: "Model" },
    { key: "year", label: "Year" },
    { key: "licensePlate", label: "License Plate" },
    { key: "actions", label: "Actions", className: "text-center w-[120px]" },
  ];

  // Table rows
  const data = vehicles.map((v) => ({
    client: getClientName(v.clientId),
    make: v.make,
    model: v.model,
    year: v.year || "-",
    licensePlate: v.licensePlate || "-",
    actions: (
      <div className="flex gap-2 justify-center">
        <Button size="sm" variant="secondary" onClick={() => onEdit(v)}>
          Edit
        </Button>
        <Button size="sm" variant="danger" onClick={() => onDelete(v)}>
          Delete
        </Button>
      </div>
    ),
  }));

  // Render table
  return <Table loading={loading} columns={columns} data={data} />;
}