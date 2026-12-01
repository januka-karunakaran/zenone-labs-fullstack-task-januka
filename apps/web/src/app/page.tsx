export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--surface-subtle)] text-[var(--foreground)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="text-lg font-semibold tracking-tight">TaskFlow</span>
          <span className="text-xs font-medium text-[var(--muted)]">
            Foundation Shell
          </span>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight">
            Personal Task Management
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
            TaskFlow foundation workspace. Authentication, task management views,
            and visual design tokens will be connected as backend increments are
            completed.
          </p>
        </section>
      </main>
    </div>
  );
}
