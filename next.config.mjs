/** @type {import('next').NextConfig} */
const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/+$/, "");

// Fail the production build early rather than shipping a frontend that calls
// localhost or has no backend origin configured.
if (process.env.NODE_ENV === "production") {
  if (!apiUrl) {
    throw new Error(
      "NEXT_PUBLIC_API_URL is required for production builds (backend origin, no /api/v1 suffix)."
    );
  }

  let parsed;
  try {
    parsed = new URL(apiUrl);
  } catch {
    throw new Error("NEXT_PUBLIC_API_URL must be a valid absolute http(s) URL.");
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("NEXT_PUBLIC_API_URL must be a valid http(s) URL.");
  }
  if (parsed.pathname !== "/" || parsed.search || parsed.hash) {
    throw new Error(
      "NEXT_PUBLIC_API_URL must be the backend origin only (no /api or /api/v1 path, query, or hash)."
    );
  }

  const isLocal = ["localhost", "127.0.0.1"].includes(parsed.hostname);
  if (process.env.VERCEL && isLocal) {
    throw new Error(
      "NEXT_PUBLIC_API_URL must point to the deployed backend, not localhost, on Vercel."
    );
  }
  if (!isLocal && parsed.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_API_URL must use https:// in production.");
  }
}

const nextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Tailwind CSS v4 (shadcn registry targets v4 syntax) — tokens stay in
  // tailwind.config.js, loaded via `@config` in src/app/globals.css.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;
