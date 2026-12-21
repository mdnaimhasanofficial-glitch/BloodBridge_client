"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

import { useAuth } from "@/context/AuthContext";
import LoadingState from "@/components/LoadingState";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * Protects every private route (dashboard/*).
 *
 * 1. While the session is being restored → spinner (never a premature
 *    redirect — a logged-in user must not bounce to /login on reload).
 * 2. No session → /login?next=<current path> so the user returns after
 *    signing in.
 * 3. status "blocked" → blocked screen (role/status come from /auth/me,
 *    i.e. the database — never from the client).
 * 4. roles={["admin"]} etc. → role gate mirroring the backend `authorize()`.
 *
 * The backend re-checks all of this on every request; this guard only
 * provides the UX.
 */
export default function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, router, pathname]);

  if (loading) return <LoadingState label="Checking your session…" />;
  if (!user) return null; // redirect in progress

  if (user.status === "blocked") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-card border border-outline bg-card p-8 text-center">
          <MaterialIcon name="block" className="mb-4 text-4xl text-danger" />
          <h1 className="mb-2 text-title-lg font-semibold text-foreground">Account Blocked</h1>
          <p className="mb-6 text-body-sm text-secondary-text">
            Your account has been blocked, so the dashboard, request actions,
            and other protected BloodBridge features are unavailable. Contact
            support if you believe this is a mistake.
          </p>
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-card border border-outline bg-card p-8 text-center">
          <MaterialIcon name="lock" className="mb-4 text-4xl text-primary" />
          <h1 className="mb-2 text-title-lg font-semibold text-foreground">Access Denied</h1>
          <p className="mb-6 text-body-sm text-secondary-text">
            This page is only available to{" "}
            {roles.map((r) => r.charAt(0).toUpperCase() + r.slice(1)).join(" and ")} accounts.
          </p>
          <Link href="/dashboard" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
