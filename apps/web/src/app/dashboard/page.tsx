'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  useCurrentUser,
  useLogoutMutation,
} from '@/features/auth/auth-hooks';

export default function DashboardPage() {
  const router = useRouter();
  const { data: user, isLoading } = useCurrentUser();
  const logoutMutation = useLogoutMutation();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <main id="main-content" className="mx-auto max-w-5xl px-4 py-12">
        <p className="text-sm text-[var(--muted)]">Loading session...</p>
      </main>
    );
  }

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[var(--surface-subtle)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="text-lg font-semibold">
              TaskFlow
            </Link>
            <nav aria-label="Primary" className="flex items-center gap-4 text-sm">
              <Link href="/dashboard" className="font-medium">
                Dashboard
              </Link>
              <Link href="/tasks" className="text-[var(--muted)] hover:underline">
                Tasks
              </Link>
              {user.role === 'ADMIN' && (
                <Link href="/admin" className="text-[var(--muted)] hover:underline">
                  Admin
                </Link>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[var(--muted)]">{user.name}</span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-1.5 text-sm"
            >
              {logoutMutation.isPending ? 'Signing out...' : 'Sign out'}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome, {user.name}
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Signed in as {user.email} ({user.role}).
        </p>
      </main>
    </div>
  );
}
