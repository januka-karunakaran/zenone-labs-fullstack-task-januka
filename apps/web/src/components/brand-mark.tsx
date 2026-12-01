export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[var(--primary)] text-white shadow-xs"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4.5 w-4.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 13l4 4L19 7" />
        </svg>
      </span>
      <div className="leading-tight">
        <span className="block text-base font-bold tracking-tight text-[var(--text)]">
          TaskFlow
        </span>
        {!compact && (
          <span className="block text-[11px] text-[var(--muted)]">
            Make progress. Every day.
          </span>
        )}
      </div>
    </div>
  );
}
