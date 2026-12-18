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
