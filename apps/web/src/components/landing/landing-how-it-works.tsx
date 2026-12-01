import { ListTodo, TrendingUp, UserPlus } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Create your account',
    description: 'Sign up in seconds to open your private personal workspace.',
    icon: UserPlus,
  },
  {
    step: '02',
    title: 'Add and organize your tasks',
    description: 'Capture tasks with due dates and move them across workflow stages.',
    icon: ListTodo,
  },
  {
    step: '03',
    title: 'Track your progress',
    description: 'Review completion metrics and stay on top of upcoming deadlines.',
    icon: TrendingUp,
  },
];

export function LandingHowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="border-t border-[var(--border)] bg-[var(--workspace)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
            How it works
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl"
          >
            From plan to progress in three simple steps.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-[14px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--primary-soft)] text-[var(--primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tracking-wider text-[var(--muted)]">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-[var(--text)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
