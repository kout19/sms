import { useState } from "react";
import { Users } from "lucide-react";
import UsersTable from "../components/user-management/UsersTable";
import UserDetailsPanel from "../components/user-management/UserDetailsPanel";
import UserEditPanel from "../components/user-management/UserEditPanel";
import DashboardHeader from "../../shared/components/DashboardHeader";
import StatCard from "@shared/components/StatCard";
import CreateUserModal from "../components/user-management/CreateUserModal";
import { useUsersSummary } from "../hooks/user-management/useUserManagement";
export default function UserManagementSettingsPage() {
  const [viewingUserId, setViewingUserId] = useState(null);
  const [editingUserId, setEditingUserId] = useState(null);
  const [creatingUser, setCreatingUser] = useState(false);
  const { data: summary } = useUsersSummary();

  const statData=[
    {title: "Total Users", subtitle:"", value:summary?.totalUsers ?? 0, icon:Users},
    {title: "Active Users", subtitle:"", value:summary?.activeUsers ?? 0, icon:Users},
    {title: "Inactive Users", subtitle:"", value:summary?.inactiveUsers ?? 0, icon:Users},
    {title: "Roles", subtitle:"", value:summary?.roleCount ?? 0, icon:Users}
  ]
  return (
    <div className="space-y-6 bg-gray-50 p-6 min-h-screen">
      <DashboardHeader
        title="User Management"
        subtitle="Manage users, their roles, and access permissions."
        icon={Users}
      />
      <div className="flex justify-end">
        <button onClick={() => setCreatingUser(true)} className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium">
          Add User
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statData.map((stat, index) => (
          <StatCard
            key={index}
            icon={stat.icon}
            value={stat.value}
            title={stat.title}
            subtitle={stat.subtitle}
            trend={stat.trend}
            trendDirection={stat.trendDirection}
            tone={stat.tone}
            color={stat.color}
          />
        ))}
      </div>

      <UsersTable
        onView={(id) => setViewingUserId(id)}
        onEdit={(id) => {
          setEditingUserId(id);
          setViewingUserId(null);
        }}
      />

      <UserDetailsPanel
        userId={viewingUserId}
        isOpen={Boolean(viewingUserId)}
        onClose={() => setViewingUserId(null)}
        onEdit={(id) => {
          setEditingUserId(id);
          setViewingUserId(null);
        }}
      />

      <UserEditPanel
        key={editingUserId || "closed"}
        userId={editingUserId}
        isOpen={Boolean(editingUserId)}
        onClose={() => setEditingUserId(null)}
      />
      <CreateUserModal isOpen={creatingUser} onClose={() => setCreatingUser(false)} />
    </div>
  );
}
