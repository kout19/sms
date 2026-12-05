import { useEffect, useState } from "react";
import { User as UserIcon } from "lucide-react";
import SlideOver from "@shared/components/SlideOver";
import {
  ACCOUNT_STATUS_STYLES,
} from "../../utils/user-management/userManagementConstants";
import { useUser, useUpdateUser, useAssignableRoles } from "../../hooks/user-management/useUserManagement";

export default function UserEditPanel({ userId, isOpen, onClose }) {
  const { data: user } = useUser(userId);
  const { data: roles = [] } = useAssignableRoles();
  const updateUser = useUpdateUser();
  const [formData, setFormData] = useState(null);
  const selectedRole = user ? roles.find((role) => role.key === user.role) : null;
  useEffect(() => {
    if (!user) {
      setFormData(null);
      return;
    }
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone || "",
      roleId: roles.find((role) => role.key === user.role)?.id || "",
      status: user.status,
    });
  }, [userId, user, roles]);
  const displayedForm = formData || (user ? {
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    roleId: selectedRole?.id || "",
    status: user.status,
  } : null);

  if (!displayedForm) return null;
  const set = (field, value) => setFormData({ ...displayedForm, [field]: value });

  const handleSave = async () => {
    try {
      await updateUser.mutateAsync({
        id: userId,
        payload: {
          firstName: displayedForm.firstName,
          lastName: displayedForm.lastName,
          email: displayedForm.email,
          phone: displayedForm.phone,
          roleId: displayedForm.roleId,
          status: displayedForm.status,
        },
      });
      onClose();
    } catch (error) {
      window.alert(error?.response?.data?.message || error.message || "Failed to update user");
    }
  };

  return (
    <SlideOver
      isOpen={isOpen}
      onClose={onClose}
      title="Edit User"
      footer={
        <div className="flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={updateUser.isPending}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium disabled:opacity-50"
          >
            {updateUser.isPending ? "Saving..." : "Save Changes"}
          </button>
        </div>
      }
    >
      <div>
        <h3 className="font-semibold text-gray-900 mb-4">
          Personal Information
        </h3>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center">
            <UserIcon className="w-5 h-5 text-indigo-400" />
          </div>
          <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
            Upload Photo
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Field
            label="First Name"
            required
            value={displayedForm.firstName}
            onChange={(v) => set("firstName", v)}
          />
          <Field
            label="Last Name"
            required
            value={displayedForm.lastName}
            onChange={(v) => set("lastName", v)}
          />
        </div>
        <Field
          label="Email"
          required
          type="email"
          value={displayedForm.email}
          onChange={(v) => set("email", v)}
        />
        <div className="mt-4">
          <Field
            label="Phone"
            value={displayedForm.phone}
            onChange={(v) => set("phone", v)}
          />
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-gray-900 mb-4">Account</h3>
        <div className="mt-4">
          <label className="text-sm text-gray-700 block mb-1.5">
            Role <span className="text-rose-500">*</span>
          </label>
          <select
            value={displayedForm.roleId}
            onChange={(e) => set("roleId", e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-4">
          <label className="text-sm text-gray-700 block mb-1.5">Status</label>
          <select
            value={displayedForm.status}
            onChange={(e) => set("status", e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white"
          >
            {Object.entries(ACCOUNT_STATUS_STYLES).map(([k, s]) => (
              <option key={k} value={k}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </SlideOver>
  );
}

function Field({ label, required, type = "text", value, onChange }) {
  return (
    <div>
      <label className="text-sm text-gray-700 block mb-1.5">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
    </div>
  );
}
