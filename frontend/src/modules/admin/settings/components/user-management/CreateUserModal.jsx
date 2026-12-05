import { useState } from "react";
import SlideOver from "@shared/components/SlideOver";
import { useAssignableRoles, useCreateUser } from "../../hooks/user-management/useUserManagement";

export default function CreateUserModal({ isOpen, onClose }) {
  const { data: roles = [] } = useAssignableRoles();
  const createUser = useCreateUser();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    roleId: "",
    status: "active",
  });

  const set = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const handleCreate = async () => {
    const result = await createUser.mutateAsync(form);
    window.alert(`User created. Temporary password: ${result.temporaryPassword}`);
    setForm({ firstName: "", lastName: "", email: "", phone: "", roleId: "", status: "active" });
    onClose();
  };

  return (
    <SlideOver
      isOpen={isOpen}
      onClose={onClose}
      title="Create User"
      footer={
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600">Cancel</button>
          <button
            onClick={handleCreate}
            disabled={createUser.isPending || !form.firstName || !form.lastName || !form.email || !form.roleId}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm disabled:opacity-50"
          >
            {createUser.isPending ? "Creating..." : "Create User"}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="First Name" value={form.firstName} onChange={(v) => set("firstName", v)} required />
          <Field label="Last Name" value={form.lastName} onChange={(v) => set("lastName", v)} required />
        </div>
        <Field label="Email" type="email" value={form.email} onChange={(v) => set("email", v)} required />
        <Field label="Phone" value={form.phone} onChange={(v) => set("phone", v)} />
        <label className="block text-sm text-gray-700">
          Role
          <select value={form.roleId} onChange={(e) => set("roleId", e.target.value)} className="mt-1.5 w-full px-3 py-2 rounded-lg border border-gray-200">
            <option value="">Select role</option>
            {roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
          </select>
        </label>
        <label className="block text-sm text-gray-700">
          Status
          <select value={form.status} onChange={(e) => set("status", e.target.value)} className="mt-1.5 w-full px-3 py-2 rounded-lg border border-gray-200">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
      </div>
    </SlideOver>
  );
}

function Field({ label, value, onChange, type = "text", required = false }) {
  return (
    <label className="block text-sm text-gray-700">
      {label} {required && <span className="text-rose-500">*</span>}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full px-3 py-2 rounded-lg border border-gray-200"
      />
    </label>
  );
}
