import PrivateRoute from "@/components/guards/PrivateRoute";
import DashboardShell from "@/components/layout/DashboardShell";

/**
 * Every /dashboard/* route is private: session restored first (no bounce on
 * reload), blocked users stopped, then the role-based shell wraps the page.
 * Role gates for admin/volunteer pages are set in each page via
 * <PrivateRoute roles={[...]}> — this layout only guards + provides chrome.
 */
export default function DashboardLayout({ children }) {
  return (
    <PrivateRoute>
      <DashboardShell>{children}</DashboardShell>
    </PrivateRoute>
  );
}
