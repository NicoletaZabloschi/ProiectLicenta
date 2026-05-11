// Vehicle create/edit form
import { useState, useEffect } from "react";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Button from "../../components/Button";
import { getClients } from "../../api/clients";

export default function VehicleForm({ initialData = {}, onSubmit }) {
  // Client list
  const [clients, setClients] = useState([]);

  // Form state
  const [form, setForm] = useState({
    clientId: initialData.clientId || "",
    make: initialData.make || "",
    model: initialData.model || "",
    year: initialData.year || "",
    licensePlate: initialData.licensePlate || "",
  });

  // Load clients
  useEffect(() => {
    const loadClients = async () => {
      try {
        const data = await getClients();
        setClients(Array.isArray(data) ? data : []);
      } catch {
        setClients([]);
      }
    };
    loadClients();
  }, []);

  // Update form field
  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Client */}
      <Select
        label="Client"
        className="w-full"
        value={form.clientId}
        onChange={(e) => handleChange("clientId", Number(e.target.value))}
        options={clients.map((c) => ({
          value: c.id,
          label: `${c.firstName} ${c.lastName}`,
        }))}
      />

      {/* Make */}
      <Input
        label="Make"
        value={form.make}
        onChange={(e) => handleChange("make", e.target.value)}
      />

      {/* Model */}
      <Input
        label="Model"
        value={form.model}
        onChange={(e) => handleChange("model", e.target.value)}
      />

      {/* Year */}
      <Input
        label="Year"
        type="number"
        value={form.year}
        onChange={(e) => handleChange("year", e.target.value)}
      />

      {/* License Plate */}
      <Input
        label="License Plate"
        value={form.licensePlate}
        onChange={(e) => handleChange("licensePlate", e.target.value)}
      />

      {/* Submit */}
      <Button variant="primary" onClick={() => onSubmit(form)}>
        Save
      </Button>
    </div>
  );
}