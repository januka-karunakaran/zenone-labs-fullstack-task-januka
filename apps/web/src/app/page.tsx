import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--surface-subtle)] text-[var(--foreground)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="text-lg font-semibold tracking-tight">TaskFlow</span>
          <nav aria-label="Authentication" className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-1.5 text-sm"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-[var(--radius-sm)] bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-[var(--accent-foreground)]"
            >
              Create account
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight">
            Personal Task Management
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
            Organize your tasks, track due dates, and monitor progress with
            secure session-based authentication.
          </p>
        </section>
      </main>
    </div>
  );
}
