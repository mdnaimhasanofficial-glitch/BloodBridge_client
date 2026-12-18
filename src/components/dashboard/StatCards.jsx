import ErrorState from "@/components/ErrorState";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * The 3 statistic cards (assignment 4.2: total user(Donors), total funding,
 * total blood donation request) from GET /api/v1/dashboard/stats — admin and
 * volunteer homes share this row.
 *
 * The design's sub-lines ("+4.8% this month", "312 verified contributors"…)
 * have no API counterpart and are not shown — see docs/DESIGN_GAPS.md.
 */
const CARDS = [
  {
    key: "totalUsers",
    label: "Total Donors",
    icon: "group",
    iconClass: "bg-primary-container text-primary",
    valueClass: "text-on-surface",
  },
  {
    key: "totalFunding",
    label: "Total Funding",
    icon: "payments",
    iconClass: "bg-tertiary-container text-tertiary",
    valueClass: "text-primary",
    money: true,
  },
  {
    key: "totalBloodDonationRequests",
    label: "Total Donation Requests",
    icon: "bloodtype",
    iconClass: "bg-secondary-container text-on-secondary-container",
    valueClass: "text-on-surface",
  },
];

function formatValue(value, money) {
  if (value == null) return "—";
  const number = Number(value);
  const text = Number.isFinite(number) ? number.toLocaleString("en-US") : String(value);
  return money ? `$${text}` : text;
}

export default function StatCards({ stats, loading, error, onRetry }) {
  if (error) {
    return <ErrorState title="Statistics unavailable" message={error} onRetry={onRetry} />;
  }

  return (
    <section className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
      {CARDS.map((card) => (
        <article
          key={card.key}
          className="flex items-start justify-between gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm"
        >
          <div>
            <p className="font-label text-label-md text-secondary-text">{card.label}</p>
            <p
              className={`mt-1 font-stat text-stat-lg-mobile tabular-nums lg:text-stat-lg ${card.valueClass}`}
            >
              {loading ? "—" : formatValue(stats?.[card.key], card.money)}
            </p>
          </div>
          <span
            className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${card.iconClass}`}
          >
            <MaterialIcon name={card.icon} />
          </span>
        </article>
      ))}
    </section>
  );
}
