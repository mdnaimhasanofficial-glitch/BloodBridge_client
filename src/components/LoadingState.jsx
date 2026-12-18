import MaterialIcon from "@/components/MaterialIcon";

/**
 * Centered loading state used while session, lists, or page data load.
 * variant="inline" renders a small row (for cards/tables),
 * default renders a full-section spinner.
 */
export default function LoadingState({ label = "Loading…", variant = "full" }) {
  if (variant === "inline") {
    return (
      <div className="flex items-center justify-center gap-2 py-8 text-secondary-text">
        <MaterialIcon name="progress_activity" className="animate-spin text-xl" />
        <span className="text-body-sm">{label}</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4">
      <MaterialIcon name="progress_activity" className="animate-spin text-4xl text-primary" />
      <p className="text-body-sm text-secondary-text">{label}</p>
    </div>
  );
}
