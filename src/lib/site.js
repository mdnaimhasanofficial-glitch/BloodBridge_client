/**
 * Public site origin used for canonical URLs, sitemap, robots and Open Graph.
 * Configure NEXT_PUBLIC_SITE_URL in production; on Vercel the production
 * deployment URL is used as a fallback, otherwise localhost for local dev.
 */
const vercelHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || "";

const configured = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();

export const SITE_URL = (
  configured ||
  (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
).replace(/\/+$/, "");
