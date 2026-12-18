import MaterialIcon from "@/components/MaterialIcon";

/**
 * Centered empty state — icon + title + hint, exactly the pattern used
 * across the design exports ("No Donation Requests Yet", "No Donors
 * Matched Your Search").
 */
export default function EmptyState({
  icon = "inbox",
  title,
  hint,
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      <span className="mb-4 flex size-16 items-center justify-center rounded-full bg-surface-container">
        <MaterialIcon name={icon} className="text-3xl text-secondary-text" />
      </span>
      <h3 className="mb-1 text-title-lg font-semibold text-foreground">{title}</h3>
      {hint && <p className="mb-6 max-w-sm text-body-sm text-secondary-text">{hint}</p>}
      {action}
    </div>
  );
}
