/**
 * Status pill using the design's semantic *-container color pairs.
 * Covers donation statuses (pending/inprogress/done/canceled) and account
 * statuses (active/blocked).
 */

const STYLES = {
  pending: { label: "Pending", className: "bg-warning-container text-on-warning-container" },
  inprogress: { label: "In Progress", className: "bg-info-container text-on-info-container" },
  done: { label: "Done", className: "bg-success-container text-on-success-container" },
  canceled: { label: "Canceled", className: "bg-danger-container text-on-danger-container" },
  active: { label: "Active", className: "bg-success-container text-on-success-container" },
  blocked: { label: "Blocked", className: "bg-danger-container text-on-danger-container" },
  // Funding payment statuses (server-controlled, PAYMENT_STRIPE.md)
  succeeded: { label: "Succeeded", className: "bg-success-container text-on-success-container" },
  failed: { label: "Failed", className: "bg-danger-container text-on-danger-container" },
};

export default function StatusBadge({ status, label }) {
  const style = STYLES[status];
  if (!style) return null;

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-label-md font-semibold ${style.className}`}
    >
      {label || style.label}
    </span>
  );
}
