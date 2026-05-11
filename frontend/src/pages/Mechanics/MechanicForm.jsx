// Mechanic create/edit form
import { useEffect, useState } from "react";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Button from "../../components/Button";
import { getSpecializations } from "../../api/specializations";

export default function MechanicForm({ initialData = {}, onSubmit }) {
  // Specialization list
  const [specializations, setSpecializations] = useState([]);

  // Form state
  const [form, setForm] = useState({
    firstName: initialData.firstName || "",
    lastName: initialData.lastName || "",
    specializationId: initialData.specializationId || "",
  });

  // Load specializations
  useEffect(() => {
    const load = async () => {
      try {
        const data = await getSpecializations();
        setSpecializations(Array.isArray(data) ? data : []);
      } catch {
        setSpecializations([]);
      }
    };
    load();
  }, []);

  // Update form field
  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Mechanic fields */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="First Name"
          value={form.firstName}
          onChange={(e) => handleChange("firstName", e.target.value)}
        />

        <Input
          label="Last Name"
          value={form.lastName}
          onChange={(e) => handleChange("lastName", e.target.value)}
        />

        {/* Specialization */}
        <Select
          label="Specialization"
          className="w-full"
          value={form.specializationId}
          onChange={(e) =>
            handleChange(
              "specializationId",
              e.target.value === "" ? "" : Number(e.target.value)
            )
          }
          options={[
            { value: "", label: "Select specialization" },
            ...specializations.map((sp) => ({
              value: sp.id,
              label: sp.name,
            })),
          ]}
        />
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <Button variant="primary" onClick={() => onSubmit(form)}>
          Save
        </Button>
      </div>
    </div>
  );
}