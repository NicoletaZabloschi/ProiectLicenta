// Service create/edit form
import { useEffect, useState } from "react";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Button from "../../components/Button";
import { getSpecializations } from "../../api/specializations";

export default function ServiceForm({ initialData = {}, onSubmit }) {
  // Specialization list
  const [specializations, setSpecializations] = useState([]);

  // Form state
  const [form, setForm] = useState({
    name: initialData.name ?? "",
    description: initialData.description ?? "",
    price: initialData.price ?? "",
    durationMinutes: initialData.durationMinutes ?? 60,
    specializationId: initialData.specializationId ?? "",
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
    <div className="flex flex-col gap-4">
      {/* Name */}
      <Input
        label="Service Name"
        value={form.name}
        onChange={(e) => handleChange("name", e.target.value)}
      />

      {/* Description */}
      <Input
        label="Description"
        value={form.description}
        onChange={(e) => handleChange("description", e.target.value)}
      />

      {/* Price */}
      <Input
        label="Price (RON)"
        type="number"
        value={form.price}
        onChange={(e) =>
          handleChange(
            "price",
            e.target.value === "" ? "" : Number(e.target.value)
          )
        }
      />

      {/* Duration */}
      <Input
        label="Duration (minutes)"
        type="number"
        value={form.durationMinutes}
        onChange={(e) =>
          handleChange(
            "durationMinutes",
            e.target.value === "" ? "" : Number(e.target.value)
          )
        }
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

      {/* Submit */}
      <Button variant="primary" onClick={() => onSubmit(form)}>
        Save
      </Button>
    </div>
  );
}