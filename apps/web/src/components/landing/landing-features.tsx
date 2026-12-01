import {
  BarChart3,
  CalendarClock,
  CheckSquare,
  Columns3,
  Search,
  ShieldCheck,
} from 'lucide-react';

const FEATURES = [
  {
    title: 'Task Management',
    description: 'Create, edit and organize daily tasks.',
    icon: CheckSquare,
  },
  {
    title: 'Kanban Workspace',
    description: 'Visualize tasks across three workflow stages.',
    icon: Columns3,
  },
  {
    title: 'Progress Dashboard',
    description: 'Understand your current task completion.',
    icon: BarChart3,
  },
  {
    title: 'Smart Search and Filters',
    description: 'Find the tasks that matter.',
    icon: Search,
  },
  {
    title: 'Due Date Tracking',
    description: 'Stay aware of upcoming and overdue tasks.',
    icon: CalendarClock,
  },
  {
    title: 'Private Workspace',
    description: 'Keep personal tasks protected through authenticated access.',
    icon: ShieldCheck,
  },
];

export function LandingFeatures() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="border-t border-[var(--border)] bg-[var(--surface)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
            Features
          </p>
          <h2
            id="features-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl"
          >
            Everything you need to stay organized.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-[14px] border border-[var(--border)] bg-[var(--workspace)]/40 p-6 transition-colors hover:border-blue-200 hover:bg-[var(--surface)]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--primary-soft)] text-[var(--primary)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-[var(--text)]">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
