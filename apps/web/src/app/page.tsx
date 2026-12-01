import Link from 'next/link';
import { BrandMark } from '@/components/brand-mark';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--workspace)] text-[var(--text)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <BrandMark compact />
          <nav aria-label="Authentication" className="flex items-center gap-3">
            <Link
              href="/login"
              className="inline-flex h-10 items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--text)] hover:bg-[var(--workspace)]"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex h-10 items-center rounded-[10px] bg-[var(--primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
            >
              Create account
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm sm:p-12">
          <span className="inline-block rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
            Personal Task Management
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
            Make progress. Every day.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[var(--muted)]">
            Organize tasks across To Do, In Progress, and Completed stages, track
            due dates without timezone drift, and stay focused with a clean
            workspace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex h-11 items-center rounded-[10px] bg-[var(--primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
            >
              Get started
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--text)] hover:bg-[var(--workspace)]"
            >
              Sign in
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
