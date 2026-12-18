"use client";

import { useAuth } from "@/context/AuthContext";
import AdminHome from "@/components/dashboard/AdminHome";
import DonorHome from "@/components/dashboard/DonorHome";
import VolunteerHome from "@/components/dashboard/VolunteerHome";

/**
 * /dashboard — the role-based home (assignment 4.1 donor, 4.2 admin,
 * 4.3 volunteer). The layout's PrivateRoute restores the session and stops
 * blocked accounts before this renders, so `user` is always set here.
 * Unknown roles fall back to the donor home (the default registration role).
 */
export default function DashboardHomePage() {
  const { user } = useAuth();

  if (user?.role === "admin") return <AdminHome />;
  if (user?.role === "volunteer") return <VolunteerHome />;
  return <DonorHome />;
}
