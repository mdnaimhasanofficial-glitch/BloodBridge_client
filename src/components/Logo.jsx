/**
 * BloodBridge "drop-and-arch" logo mark — extracted verbatim from the
 * homepage design export (stitch_bloodbridge_healthcare_platform).
 * Pink rounded square, burgundy arch, coral inner arch, teal center dot.
 */
export default function Logo({ size = 36, withWordmark = false, onDark = false }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* On the burgundy login panel the export uses a white tile. */}
        <rect width="36" height="36" rx="10" fill={onDark ? "#FFFFFF" : "#FFEDEC"} />
        <path
          d="M9 24C9 17.5 14 11 18 7.5C22 11 27 17.5 27 24"
          stroke="#8F2635"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M12.5 25.5C12.5 21 15.2 16.5 18 13.5C20.8 16.5 23.5 21 23.5 25.5"
          stroke="#F07868"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="18" cy="23.5" r="2.75" fill="#176B68" />
      </svg>
      {withWordmark && (
        <span className="text-title-md font-bold text-primary">BloodBridge</span>
      )}
    </span>
  );
}
