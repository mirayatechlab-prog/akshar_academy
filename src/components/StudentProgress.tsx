import { CalendarDays, Smartphone } from 'lucide-react';

const weeklyTests = [
  { classes: 'Classes 5–8', schedule: '1 test every Sunday' },
  { classes: 'Classes 9–10', schedule: '1 test every Sunday' },
  { classes: 'Classes 11–12', schedule: '4 tests per week' },
];

export function StudentProgress() {
  return (
    <section className="border-y border-brand-border bg-brand-canvas py-16">
      <div className="mx-auto grid max-w-7xl gap-6 px-6 md:grid-cols-2 lg:px-8">
        <article className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8">
          <CalendarDays className="mb-4 size-7 text-brand-indigo" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-brand-ink">Weekly Tests</h2>
          <dl className="mt-4 divide-y divide-brand-border">
            {weeklyTests.map(({ classes, schedule }) => (
              <div key={classes} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3">
                <dt className="font-semibold text-brand-ink">{classes}</dt>
                <dd className="text-slate-600">{schedule}</dd>
              </div>
            ))}
          </dl>
        </article>
        <article className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8">
          <Smartphone className="mb-4 size-7 text-brand-indigo" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-brand-ink">Parent Mobile App</h2>
          <p className="mt-4 leading-relaxed text-slate-600">
            Akshar Academy has a dedicated mobile app where parents can check their child’s
            attendance, view test results, and track fees anytime, anywhere.
          </p>
          <a href="/contact" className="mt-6 inline-block font-semibold text-brand-indigo underline underline-offset-4">
            Ask About App Access
          </a>
        </article>
      </div>
    </section>
  );
}
