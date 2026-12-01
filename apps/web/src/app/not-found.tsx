import Link from 'next/link';
import { BrandMark } from '@/components/brand-mark';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--workspace)] p-4">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-sm">
        <div className="flex justify-center">
          <BrandMark compact />
        </div>
        <h1 className="mt-6 text-2xl font-bold text-[var(--text)]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          The page you requested does not exist or has moved.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-11 items-center rounded-[10px] bg-[var(--primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)]"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
