/**
 * Resolves the backend origin used by browser requests and Better Auth.
 *
 * NEXT_PUBLIC_API_URL is required for production builds (enforced in
 * next.config.mjs). It must be the backend origin only — callers already
 * include their route mount prefixes (/api/v1/... and /api/auth/...).
 * Localhost is a development-only fallback.
 */
const configured = (process.env.NEXT_PUBLIC_API_URL || "").trim();

export const API_BASE_URL = (
  configured ||
  (process.env.NODE_ENV === "development" ? "http://localhost:5000" : "")
).replace(/\/+$/, "");
