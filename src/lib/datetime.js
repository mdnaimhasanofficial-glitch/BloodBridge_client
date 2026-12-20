/** Date/time formatting for donation requests (backend formats: YYYY-MM-DD, HH:mm). */

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "YYYY-MM-DD" → "Dec 18, 2026" (parsed as local date, no tz shift). */
export function formatDate(value) {
  const [y, m, d] = String(value || "").split("-");
  if (!y || !m || !d) return value;
  return `${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`;
}

/** "HH:mm" → "10:30 AM". */
export function formatTime(value) {
  const [hRaw, m = "00"] = String(value || "").split(":");
  const hour = Number(hRaw);
  if (Number.isNaN(hour)) return value;
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${m} ${suffix}`;
}

/** ISO timestamp (API Date) → "Dec 17, 2026" in the viewer's local time. */
export function formatIsoDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

/** ISO timestamp (API Date) → "Dec 17, 2026, 10:30 AM" local time. */
export function formatIsoDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return `${formatIsoDate(value)}, ${formatTime(
    `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`
  )}`;
}
