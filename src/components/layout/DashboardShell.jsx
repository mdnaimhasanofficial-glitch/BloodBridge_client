"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/context/AuthContext";
import Logo from "@/components/Logo";
import MaterialIcon from "@/components/MaterialIcon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

/**
 * Role-based dashboard navigation (sidebar + topbar), from the three
 * dashboard design exports. One shell serves donor / admin / volunteer —
 * only the nav items differ. Notifications bell intentionally omitted
 * (no backend API — see docs/DESIGN_GAPS.md).
 */
const NAV = {
  donor: [
    { href: "/dashboard", label: "Dashboard Home", icon: "dashboard" },
    { href: "/dashboard/my-donation-requests", label: "My Donation Requests", icon: "bloodtype" },
    { href: "/dashboard/create-donation-request", label: "Create Request", icon: "add_circle" },
    { href: "/dashboard/profile", label: "Profile", icon: "person" },
  ],
  admin: [
    { href: "/dashboard", label: "Dashboard Home", icon: "dashboard" },
    { href: "/dashboard/all-users", label: "All Users", icon: "group" },
    { href: "/dashboard/all-blood-donation-request", label: "All Donation Requests", icon: "bloodtype" },
  ],
  volunteer: [
    { href: "/dashboard", label: "Dashboard Home", icon: "dashboard" },
    { href: "/dashboard/all-blood-donation-request", label: "All Donation Requests", icon: "bloodtype" },
  ],
};

/** Topbar heading per route (longest prefix wins). */
const TITLES = [
  ["/dashboard/my-donation-requests", "My Donation Requests"],
  ["/dashboard/create-donation-request", "Create Donation Request"],
  ["/dashboard/edit-donation-request", "Edit Donation Request"],
  ["/dashboard/all-blood-donation-request", "All Donation Requests"],
  ["/dashboard/all-users", "All Users"],
  ["/dashboard/profile", "Profile"],
  ["/dashboard", "Dashboard Home"],
];

/** Home topbar title per role (each dashboard export names it differently). */
const HOME_TITLES = {
  admin: "Admin Overview",
  volunteer: "Volunteer Overview",
  donor: "Dashboard Home",
};

export default function DashboardShell({ children }) {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = NAV[user?.role] || NAV.donor;
  const title =
    pathname === "/dashboard"
      ? HOME_TITLES[user?.role] || "Dashboard Home"
      : TITLES.find(([prefix]) => pathname.startsWith(prefix))?.[1] || "Dashboard";

  const isActive = (href) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  const initials = user?.name
    ?.split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-screen">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-on-surface/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 -translate-x-full flex-col justify-between border-r border-outline bg-surface transition-transform duration-state-change ease-state-change lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : ""
        }`}
      >
        <div className="flex flex-col">
          {/* Brand */}
          <div className="flex h-16 items-center justify-between border-b border-outline px-gutter-lg">
            <Link href="/" className="flex items-center gap-2.5">
              <Logo size={32} />
              <span className="font-headline text-title-md text-on-surface">
                BloodBridge
              </span>
            </Link>
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-secondary-text hover:bg-surface-container lg:hidden"
            >
              <MaterialIcon name="close" />
            </button>
          </div>

          {/* Navigation */}
          <nav aria-label="Dashboard" className="flex flex-col gap-1 p-gutter-md">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 font-label text-label-lg transition-colors duration-state-change ease-state-change ${
                  isActive(item.href)
                    ? "bg-primary-container text-on-primary-container"
                    : "text-secondary-text hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                <MaterialIcon name={item.icon} className="text-title-md" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* User + Logout */}
        <div className="flex flex-col gap-gutter-sm border-t border-outline p-gutter-md">
          <div className="flex items-center gap-3 px-2 py-1">
            <Avatar className="h-10 w-10 border border-outline">
              <AvatarImage src={user?.image || undefined} alt={user?.name || ""} />
              <AvatarFallback className="bg-primary-container text-on-primary-container">
                {initials || "?"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-label text-label-lg text-on-surface">
                {user?.name}
              </p>
              <p className="truncate font-body text-body-sm capitalize text-secondary-text">
                {user?.role}
                {user?.bloodGroup ? ` · ${user.bloodGroup}` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2.5 rounded-lg px-3.5 py-2 font-label text-label-lg text-danger transition-colors duration-state-change hover:bg-danger-container"
          >
            <MaterialIcon name="logout" className="text-title-md" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-gutter-md border-b border-outline bg-surface px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-outline text-on-surface hover:bg-surface-container lg:hidden"
            >
              <MaterialIcon name="menu" />
            </button>
            <h1 className="font-headline text-title-lg text-on-surface">{title}</h1>
          </div>

          <div className="flex items-center gap-gutter-sm">
            {/* Export topbar badge — volunteer screens only (screen 16/17) */}
            {user?.role === "volunteer" && (
              <span className="rounded-full bg-tertiary-container px-3 py-1 font-label text-label-md text-on-tertiary-container">
                Volunteer Access
              </span>
            )}
            {/* Avatar → profile (gap G3: gives admin/volunteer profile access) */}
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-2 rounded-full border border-outline py-1 pl-2 pr-3 transition-colors hover:bg-surface-container"
            >
              <Avatar className="h-7 w-7">
                <AvatarImage src={user?.image || undefined} alt={user?.name || ""} />
                <AvatarFallback className="bg-primary-container text-on-primary-container">
                  {initials || "?"}
                </AvatarFallback>
              </Avatar>
              <span className="hidden font-label text-label-md text-on-surface sm:inline">
                {user?.name?.split(" ")[0]}
                {user?.name?.split(" ")[1] ? ` ${user.name.split(" ")[1][0]}.` : ""}
              </span>
              <MaterialIcon name="expand_more" className="text-body-md text-secondary-text" />
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-gutter-xl p-gutter-md sm:p-gutter-lg lg:p-gutter-xl">
          {children}
        </main>
      </div>
    </div>
  );
}
