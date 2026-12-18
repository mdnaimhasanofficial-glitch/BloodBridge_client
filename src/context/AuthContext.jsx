"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

import { authClient } from "@/lib/auth-client";
import { apiFetch, setToken } from "@/lib/api";

/**
 * Global auth state for the whole app.
 *
 * On load: Better Auth restores the session from the httpOnly cookie, then
 * GET /api/v1/auth/me returns the profile (role + status from the DB — never
 * trusted from the client). This is what keeps private routes alive after a
 * page refresh (assignment rule).
 *
 * States: loading (session being restored) → user (active/blocked) or null.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /** Fetch the fresh profile via the JWT flow. Returns the user or null. */
  const fetchProfile = useCallback(async () => {
    try {
      const { data } = await apiFetch("/api/v1/auth/me");
      setUser(data);
      return data;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  /** Re-check the session (used on mount and after sign-in/out). */
  const refresh = useCallback(async () => {
    try {
      const { data } = await authClient.getSession();
      if (data?.session) return await fetchProfile();
    } catch {
      // fall through — no usable session
    }
    setToken(null);
    setUser(null);
    return null;
  }, [fetchProfile]);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  /** Sign out: destroy the session server-side, clear memory, reset state. */
  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // session may already be gone — local state is cleared regardless
    }
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isBlocked: user?.status === "blocked",
    refresh,
    fetchProfile,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
