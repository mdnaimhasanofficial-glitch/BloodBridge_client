/**
 * Blood-group badge — burgundy focal badge from the design system.
 * <BloodGroupBadge group="B+" /> (large for cards, small for table rows)
 */
export default function BloodGroupBadge({ group, size = "md" }) {
  const sizeClass =
    size === "lg"
      ? "px-4 py-2 text-title-md"
      : size === "sm"
        ? "px-2 py-0.5 text-label-md"
        : "px-3 py-1 text-label-lg";

  return (
    <span
      className={`inline-flex items-center justify-center rounded-md bg-primary font-semibold text-white ${sizeClass}`}
    >
      {group}
    </span>
  );
}
