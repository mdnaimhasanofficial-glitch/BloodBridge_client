import { SITE_URL } from "@/lib/site";

/** Keep crawlers out of private dashboards, APIs and private request details. */
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/api/", "/donation-requests/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
