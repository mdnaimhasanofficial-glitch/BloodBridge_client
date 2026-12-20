import { SITE_URL } from "@/lib/site";

/**
 * Public pages only — private routes (/dashboard, /donation-requests/:id)
 * are intentionally excluded. No lastModified so the route stays static
 * under Cache Components.
 */
export default function sitemap() {
  const pages = [
    { path: "", changeFrequency: "daily", priority: 1 },
    { path: "/donation-requests", changeFrequency: "hourly", priority: 0.9 },
    { path: "/search", changeFrequency: "weekly", priority: 0.8 },
    { path: "/register", changeFrequency: "monthly", priority: 0.5 },
    { path: "/login", changeFrequency: "monthly", priority: 0.3 },
  ];

  return pages.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path || "/"}`,
    changeFrequency,
    priority,
  }));
}
