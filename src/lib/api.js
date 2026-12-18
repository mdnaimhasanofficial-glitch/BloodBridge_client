/**
 * One fetch helper for every custom /api/v1 endpoint.
 *
 * Response contract (docs/API_RESPONSE_FORMAT.md):
 *   success → { success: true,  message, data }
 *   failure → { success: false, message, errors? }   (errors only for zod)
 *
 * Auth (docs/AUTHENTICATION_FLOW.md):
 *   - session cookie (httpOnly) authenticates /api/auth/* calls
 *   - the HS256 JWT is exchanged from that session, held IN MEMORY ONLY
 *     (never localStorage/sessionStorage), and refreshed once on 401
 *     (TTL is 1 hour).
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// In-memory token — module variable, cleared on sign-out.
let token = null;

export function setToken(newToken) {
  token = newToken || null;
}

export function getToken() {
  return token;
}

/** Error carrying the server's safe-to-display message + optional zod errors. */
export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.name = "ApiError";
    this.status = status; // 0 = network unreachable
    this.errors = errors || null;
  }
}

/** POST /api/auth/jwt — exchange the session cookie for the Bearer token. */
async function requestToken() {
  try {
    const res = await fetch(`${API_URL}/api/auth/jwt`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) return null;
    const body = await res.json().catch(() => null);
    const newToken = body?.data?.token || null;
    token = newToken;
    return newToken;
  } catch {
    return null;
  }
}

async function rawFetch(path, { method = "GET", body, authToken } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Please check your connection and try again.");
  }

  const json = await res.json().catch(() => null);

  if (!res.ok || json?.success === false) {
    throw apiErrorFrom(res.status, json);
  }

  return json;
}

// Builds the error from the server envelope, with safe fallbacks.
function apiErrorFrom(status, json) {
  const message = json?.message || "Something went wrong. Please try again.";
  return new ApiError(status, message, json?.errors);
}

/**
 * apiFetch("/api/v1/donations/mine", { method, body })
 * Resolves with the full envelope { success, message, data }.
 * Rejects with ApiError (status, message, errors) on any failure.
 *
 * auth: false for public endpoints (health, donor search, public requests).
 * On 401 the token is refreshed from the session once and the call retried —
 * after that the error propagates so guards can redirect to /login.
 */
export async function apiFetch(path, { method = "GET", body, auth = true, retry = true } = {}) {
  if (auth && !token) await requestToken();
  const hadToken = Boolean(token);

  try {
    return await rawFetch(path, { method, body, authToken: auth ? token : null });
  } catch (error) {
    const expired = error instanceof ApiError && error.status === 401 && auth && retry && hadToken;
    if (expired) {
      const fresh = await requestToken();
      if (fresh) return rawFetch(path, { method, body, authToken: fresh });
    }
    throw error;
  }
}
