import { useEffect, useState } from "react";
import { DataTable } from "@/components/shared/DataTable";
import { apiFetch } from "@/api/client";

const ROLE_STYLES = {
  admin: "bg-purple-50 text-purple-700 border-purple-200",
  pm: "bg-cyan-50 text-cyan-700 border-cyan-200",
  exec: "bg-blue-50 text-blue-700 border-blue-200",
  analyst: "bg-slate-100 text-slate-600 border-slate-200",
};

const COLUMNS = [
  {
    header: "Username", key: "username",
    render: (r) => <span className="font-medium">{r.username}</span>,
  },
  { header: "Email", key: "email" },
  {
    header: "Role", key: "role",
    render: (r) => {
      const cls = ROLE_STYLES[r.role] || ROLE_STYLES.analyst;
      return (
        <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${cls}`}>
          {r.role}
        </span>
      );
    },
  },
];

export function AdminUsersSection() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/admin/users")
      .then((d) => setUsers(d.users || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (error) {
    return (
      <div className="bg-white rounded-xl border border-border p-5 text-sm text-destructive">
        {error}
      </div>
    );
  }

  return (
    <DataTable
      data={users}
      columns={COLUMNS}
      searchKeys={["username", "email", "role"]}
      defaultPageSize={10}
      title="Admin Users"
      subtitle="Users with role-based access to this dashboard."
      loading={loading}
      emptyMessage="No users found."
    />
  );
}
