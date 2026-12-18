/**
 * Status pill using the design's semantic *-container color pairs.
 * Covers donation statuses (pending/inprogress/done/canceled) and account
 * statuses (active/blocked).
 */

const STYLES = {
  pending: { label: "Pending", className: "bg-warning-container text-warning-on-container" },
  inprogress: { label: "In Progress", className: "bg-info-container text-info-on-container" },
  done: { label: "Done", className: "bg-success-container text-success-on-container" },
  canceled: { label: "Canceled", className: "bg-danger-container text-danger-on-container" },
  active: { label: "Active", className: "bg-success-container text-success-on-container" },
  blocked: { label: "Blocked", className: "bg-danger-container text-danger-on-container" },
};

export default function StatusBadge({ status }) {
  const style = STYLES[status];
  if (!style) return null;

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-label-md font-semibold ${style.className}`}
    >
      {style.label}
    </span>
  );
}
