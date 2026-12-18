import { Suspense } from "react";

import PrivateRoute from "@/components/guards/PrivateRoute";
import DashboardShell from "@/components/layout/DashboardShell";
import LoadingState from "@/components/LoadingState";

/**
 * Every /dashboard/* route is private: session restored first (no bounce on
 * reload), blocked users stopped, then the role-based shell wraps the page.
 * Role gates for admin/volunteer pages are set in each page via
 * <PrivateRoute roles={[...]}> — this layout only guards + provides chrome.
 *
 * The Suspense boundary covers the URL-data hooks in the guard and shell
 * (usePathname): static dashboard routes resolve them at build, but a
 * dynamic route (edit-donation-request/[id]) has no URL during prerender.
 * Next's instant-navigation rule requires those reads to sit inside
 * Suspense (nextjs.org/docs/messages/blocking-prerender-client-hook) — the
 * build ships a loading shell and streams the real chrome at request time.
 */
export default function DashboardLayout({ children }) {
  return (
    <Suspense fallback={<LoadingState label="Loading dashboard…" />}>
      <PrivateRoute>
        <DashboardShell>{children}</DashboardShell>
      </PrivateRoute>
    </Suspense>
  );
}
