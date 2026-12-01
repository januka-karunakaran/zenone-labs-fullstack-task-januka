import { Calendar, CheckCircle2, Circle, Clock } from 'lucide-react';

const PREVIEW_STATS = [
  { label: 'Total tasks', value: '12' },
  { label: 'In progress', value: '4' },
  { label: 'Completed', value: '6' },
];

const PREVIEW_COLUMNS = [
  {
    title: 'To Do',
    badgeClass: 'bg-slate-100 text-slate-700',
    count: '2',
    tasks: [
      { title: 'Outline weekly priorities', due: 'Tomorrow' },
      { title: 'Prepare sprint notes', due: 'Fri' },
    ],
  },
  {
    title: 'In Progress',
    badgeClass: 'bg-[var(--primary-soft)] text-[var(--primary)]',
    count: '2',
    tasks: [
      { title: 'Review API documentation', due: 'Today' },
      { title: 'Update onboarding checklist', due: 'Thu' },
    ],
  },
  {
    title: 'Completed',
    badgeClass: 'bg-emerald-50 text-emerald-700',
    count: '2',
    tasks: [
      { title: 'Set up personal workspace', due: 'Done' },
      { title: 'Organize Q4 milestones', due: 'Done' },
    ],
  },
];

export function LandingProductPreview() {
  return (
    <div
      aria-label="Illustrative preview of the TaskFlow dashboard and Kanban board"
      className="relative rounded-[20px] border border-blue-100 bg-[var(--primary-soft)]/70 p-3 sm:p-5"
    >
      <div className="overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--surface)] shadow-md">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--workspace)] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="ml-2 text-xs font-semibold text-[var(--text)]">
              Workspace Overview
            </span>
          </div>
          <span className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--primary)]">
            Sample preview
          </span>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-3 gap-2.5 border-b border-[var(--border)] bg-[var(--surface)] p-3.5 sm:gap-3 sm:p-4">
          {PREVIEW_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-[10px] border border-[var(--border)] bg-[var(--workspace)]/60 px-3 py-2"
            >
              <p className="text-[11px] font-medium text-[var(--muted)]">
                {stat.label}
              </p>
              <p className="mt-0.5 text-lg font-bold tracking-tight text-[var(--text)] sm:text-xl">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Mini 3-column Kanban */}
        <div className="grid grid-cols-1 gap-3 bg-[var(--workspace)]/40 p-3.5 sm:grid-cols-3 sm:p-4">
          {PREVIEW_COLUMNS.map((col) => (
            <div
              key={col.title}
              className="rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-2.5"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${col.badgeClass}`}
                >
                  {col.title}
                </span>
                <span className="text-[11px] font-medium text-[var(--muted)]">
                  {col.count}
                </span>
              </div>

              <div className="space-y-2">
                {col.tasks.map((task) => (
                  <div
                    key={task.title}
                    className="rounded-lg border border-[var(--border)] bg-[var(--workspace)]/50 p-2"
                  >
                    <div className="flex items-start gap-1.5">
                      {col.title === 'Completed' ? (
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                      ) : col.title === 'In Progress' ? (
                        <Clock
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                      )}
                      <p className="text-xs font-medium leading-snug text-[var(--text)]">
                        {task.title}
                      </p>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1 text-[10px] text-[var(--muted)]">
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      <span>{task.due}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
