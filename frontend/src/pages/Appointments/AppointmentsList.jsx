// Appointment list table
import Table from "../../components/Table";
import Button from "../../components/Button";

export default function AppointmentList({
  appointments,
  clients,
  vehicles,
  mechanics,
  services,
  loading,
  onEdit,
  onDelete,
}) {
  // Lookup helpers
  const getClient = (id) => clients.find((c) => c.id === id);
  const getVehicle = (id) => vehicles.find((v) => v.id === id);
  const getMechanic = (id) => mechanics.find((m) => m.id === id);
  const getService = (id) => services.find((s) => s.id === id);

  // Table columns
  const columns = [
    { key: "client", label: "Client" },
    { key: "vehicle", label: "Vehicle" },
    { key: "mechanic", label: "Mechanic" },
    { key: "service", label: "Service" },
    { key: "date", label: "Date" },
    { key: "actions", label: "Actions", className: "text-center w-[120px]" },
  ];

  // Table rows
  const data = appointments.map((a) => {
    const c = getClient(a.clientId);
    const v = getVehicle(a.vehicleId);
    const m = getMechanic(a.mechanicId);
    const s = getService(a.serviceId);

    return {
      id: a.id,
      client: c ? `${c.firstName} ${c.lastName}` : "—",
      vehicle: v ? `${v.make} ${v.model} (${v.licensePlate})` : "—",
      mechanic: m ? `${m.firstName} ${m.lastName}` : "—",
      service: s ? s.name : "—",

      date: new Date(a.startTime).toLocaleString("ro-RO", {
        dateStyle: "medium",
        timeStyle: "short",
      }),

      actions: (
        <div className="flex gap-2 justify-center">
          <Button size="sm" variant="secondary" onClick={() => onEdit(a)}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => onDelete(a)}>
            Delete
          </Button>
        </div>
      ),
    };
  });

  // Render table
  return <Table loading={loading} columns={columns} data={data} />;
}