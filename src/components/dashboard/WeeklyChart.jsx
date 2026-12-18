/**
 * "Weekly completed vs. pending requests" bar chart (admin + volunteer
 * homes).
 *
 * DESIGN CONTENT: no analytics endpoint exists in the backend contract, so
 * the weekly series ships exactly as exported (same rationale as the
 * homepage impact stats — see docs/DESIGN_GAPS.md). Heights are the
 * export's percentages; no fabricated count tooltips are rendered.
 */
const WEEKS = [
  { label: "Nov 11", completed: 65, pending: 30 },
  { label: "Nov 18", completed: 78, pending: 25 },
  { label: "Nov 25", completed: 70, pending: 35 },
  { label: "Dec 02", completed: 88, pending: 22 },
  { label: "Dec 09", completed: 82, pending: 28 },
  { label: "Dec 16", completed: 95, pending: 20 },
];

export default function WeeklyChart({ title }) {
  return (
    <section className="flex flex-col gap-gutter-lg rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:p-gutter-xl">
      <div className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-center">
        <div>
          <h2 className="font-headline text-title-lg text-on-surface">{title}</h2>
          <p className="font-body text-body-sm text-secondary-text">
            Weekly completed vs. pending requests (Nov–Dec 2026)
          </p>
        </div>
        <div className="flex items-center gap-gutter-md font-label text-label-md">
          <span className="inline-flex items-center gap-1.5 text-on-surface">
            <span className="h-3 w-3 rounded-sm bg-primary" aria-hidden="true" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5 text-on-surface">
            <span className="h-3 w-3 rounded-sm bg-tertiary" aria-hidden="true" />
            Pending
          </span>
        </div>
      </div>

      <div className="grid h-56 grid-cols-6 items-end gap-gutter-sm border-b border-outline pb-gutter-sm pt-gutter-md sm:gap-gutter-lg">
        {WEEKS.map((week) => (
          <div key={week.label} className="flex h-full flex-col items-center justify-end gap-2">
            <div className="flex h-40 w-full items-end justify-center gap-1.5">
              <div
                className="w-5 rounded-t-md bg-primary sm:w-7"
                style={{ height: `${week.completed}%` }}
                aria-hidden="true"
              />
              <div
                className="w-5 rounded-t-md bg-tertiary sm:w-7"
                style={{ height: `${week.pending}%` }}
                aria-hidden="true"
              />
            </div>
            <span className="font-body text-label-md tabular-nums text-secondary-text">
              {week.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
