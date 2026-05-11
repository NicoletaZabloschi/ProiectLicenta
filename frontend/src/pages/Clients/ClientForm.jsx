// Client create/edit form
import { useState } from "react";
import Input from "../../components/Input";
import Button from "../../components/Button";

export default function ClientForm({ initialData = {}, onSubmit }) {
  // Form state
  const [form, setForm] = useState({
    firstName: initialData.firstName || "",
    lastName: initialData.lastName || "",
    phone: initialData.phone || "",
    email: initialData.email || "",
  });

  // Update form field
  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="flex flex-col gap-4">
      {/* First Name */}
      <Input
        label="First Name"
        value={form.firstName}
        onChange={(e) => handleChange("firstName", e.target.value)}
      />

      {/* Last Name */}
      <Input
        label="Last Name"
        value={form.lastName}
        onChange={(e) => handleChange("lastName", e.target.value)}
      />

      {/* Phone */}
      <Input
        label="Phone"
        value={form.phone}
        onChange={(e) => handleChange("phone", e.target.value)}
      />

      {/* Email */}
      <Input
        label="Email"
        value={form.email}
        onChange={(e) => handleChange("email", e.target.value)}
      />

      {/* Submit */}
      <Button variant="primary" onClick={() => onSubmit(form)}>
        Save
      </Button>
    </div>
  );
}