import Link from 'next/link';
import { BrandMark } from '@/components/brand-mark';

export function LandingCtaAndFooter() {
  return (
    <>
      <section
        aria-labelledby="cta-heading"
        className="border-t border-[var(--border)] bg-[var(--surface)] py-14 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[18px] border border-blue-100 bg-[var(--primary-soft)] px-6 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-10">
            <div>
              <h2
                id="cta-heading"
                className="text-2xl font-bold tracking-tight text-[var(--text)]"
              >
                Ready to make progress?
              </h2>
              <p className="mt-1.5 text-sm text-[var(--muted)] sm:text-base">
                Your next productive day starts here.
              </p>
            </div>
            <Link
              href="/register"
              className="inline-flex h-11 shrink-0 items-center rounded-[10px] bg-[var(--primary)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              Create your account
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border)] bg-[var(--workspace)] py-10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center">
          <div className="max-w-xs">
            <BrandMark compact />
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--muted)]">
              Personal task management and Kanban workspace built for focused
              daily progress.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--muted)]"
          >
            <a
              href="#features"
              className="hover:text-[var(--text)] focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)]"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[var(--text)] focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)]"
            >
              How it works
            </a>
            <Link
              href="/login"
              className="hover:text-[var(--text)] focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)]"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="hover:text-[var(--text)] focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)]"
            >
              Create account
            </Link>
            <a
              href="https://github.com/januka-karunakaran/zenone-labs-fullstack-task-januka"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--text)] focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)]"
            >
              GitHub
            </a>
          </nav>
        </div>

        <div className="mx-auto mt-8 max-w-6xl border-t border-[var(--border)] px-4 pt-6 sm:px-6">
          <p className="text-xs text-[var(--muted)]">
            &copy; {new Date().getFullYear()} TaskFlow. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
