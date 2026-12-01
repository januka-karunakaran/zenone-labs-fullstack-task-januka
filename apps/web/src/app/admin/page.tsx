'use client';

import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/app-shell';
import { apiRequest } from '@/lib/api-client';

interface AdminStats {
  totalUsers: number;
  totalTasks: number;
  toDo: number;
  inProgress: number;
  completed: number;
}

interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  taskCount: number;
  createdAt: string;
}

interface AdminUsersResponse {
  items: AdminUserRow[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

function AdminContent() {
  const statsQuery = useQuery<AdminStats>({
    queryKey: ['admin', 'stats'],
    queryFn: () => apiRequest<AdminStats>('/admin/stats'),
  });

  const usersQuery = useQuery<AdminUsersResponse>({
    queryKey: ['admin', 'users'],
    queryFn: () => apiRequest<AdminUsersResponse>('/admin/users?page=1&limit=20'),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Admin Overview</h1>

      {statsQuery.data && (
        <section aria-label="System statistics" className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {[
            { label: 'Users', value: statsQuery.data.totalUsers },
            { label: 'Total Tasks', value: statsQuery.data.totalTasks },
            { label: 'To Do', value: statsQuery.data.toDo },
            { label: 'In Progress', value: statsQuery.data.inProgress },
            { label: 'Completed', value: statsQuery.data.completed },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <p className="text-xs font-medium text-[var(--muted)]">{card.label}</p>
              <p className="mt-2 text-2xl font-semibold">{card.value}</p>
            </div>
          ))}
        </section>
      )}

      {usersQuery.data && (
        <section aria-label="User metadata" className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-xs text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Tasks</th>
              </tr>
            </thead>
            <tbody>
              {usersQuery.data.items.map((u) => (
                <tr key={u.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3 text-[var(--muted)]">{u.email}</td>
                  <td className="px-4 py-3">{u.role}</td>
                  <td className="px-4 py-3">{u.taskCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <AppShell>
      {(user) =>
        user.role === 'ADMIN' ? (
          <AdminContent />
        ) : (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] border border-[var(--destructive)] p-6 text-sm text-[var(--destructive)]"
          >
            403 Forbidden — Administrator access is required.
          </div>
        )
      }
    </AppShell>
  );
}
