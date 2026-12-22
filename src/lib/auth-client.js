import { createAuthClient } from "better-auth/react";

import { API_BASE_URL } from "@/lib/api-url";

/**
 * Better Auth React client — owns sign-up / sign-in / sign-out / session
 * cookies (AUTHENTICATION_FLOW.md). All requests carry the httpOnly session
 * cookie (`credentials: "include"`), which is what keeps private routes alive
 * after a page refresh.
 *
 * The Bearer JWT for /api/v1 lives separately in lib/api.js (memory only).
 */
export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  fetchOptions: {
    credentials: "include",
  },
});
