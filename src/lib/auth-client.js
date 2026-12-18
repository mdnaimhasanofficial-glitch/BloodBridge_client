import { createAuthClient } from "better-auth/react";

/**
 * Better Auth React client — owns sign-up / sign-in / sign-out / session
 * cookies (AUTHENTICATION_FLOW.md). All requests carry the httpOnly session
 * cookie (`credentials: "include"`), which is what keeps private routes alive
 * after a page refresh.
 *
 * The Bearer JWT for /api/v1 lives separately in lib/api.js (memory only).
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
  fetchOptions: {
    credentials: "include",
  },
});
