/**
 * Material Symbols Outlined icon — the icon set used by the design export.
 * The font stylesheet is loaded once in src/app/layout.js.
 *
 * <MaterialIcon name="dashboard" className="text-2xl" />
 */
export default function MaterialIcon({ name, className = "", fill = false }) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined select-none ${fill ? "fill" : ""} ${className}`}
    >
      {name}
    </span>
  );
}
