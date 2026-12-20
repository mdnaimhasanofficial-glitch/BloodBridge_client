/**
 * Public site origin used for canonical URLs, sitemap, robots and Open Graph.
 * Configure NEXT_PUBLIC_SITE_URL in production; localhost is the dev default.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/+$/, "");
