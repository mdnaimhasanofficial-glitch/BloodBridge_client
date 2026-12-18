"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/datetime";
import OverviewHome from "@/components/dashboard/OverviewHome";
import StatusBadge from "@/components/StatusBadge";
import ErrorState from "@/components/ErrorState";

/**
 * Admin dashboard home (assignment 4.2) — rebuilt from
 * bloodbridge_admin_dashboard_home/code.html: welcome + stat cards + chart
 * (shared OverviewHome), plus the Recent Donation Requests (7/12) and
 * Recent Users (5/12) cards.
 *
 * Real data: GET /donations/all?limit=3 and GET /users?limit=3 (admin).
 * Each card loads independently — one failure never hides the others.
 */
export default function AdminHome() {
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [requestsResult, usersResult] = await Promise.allSettled([
      apiFetch("/api/v1/donations/all?limit=3"),
      apiFetch("/api/v1/users?limit=3"),
    ]);

    setRequests(
      requestsResult.status === "fulfilled" ? requestsResult.value.data?.items || [] : []
    );
    setUsers(usersResult.status === "fulfilled" ? usersResult.value.data?.items || [] : []);
    setErrors({
      requests:
        requestsResult.status === "rejected" ? requestsResult.reason.message : null,
      users: usersResult.status === "rejected" ? usersResult.reason.message : null,
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <OverviewHome
      subtitle="Platform-wide donor readiness, funding momentum, and urgent transfusion coordination."
      chartTitle="Donation Requests Analytics"
    >
      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        {/* Recent Donation Requests (7/12) */}
        <section className="overflow-hidden rounded-card border border-outline bg-surface shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between border-b border-outline px-gutter-lg py-gutter-md">
            <h2 className="font-headline text-title-md text-on-surface">
              Recent Donation Requests
            </h2>
            <Link
              href="/dashboard/all-blood-donation-request"
              className="font-label text-label-md text-primary hover:underline"
            >
              Manage all
            </Link>
          </div>

          {loading ? (
            <ListSkeleton />
          ) : errors.requests ? (
            <ErrorState
              title="Couldn't load requests"
              message={errors.requests}
              onRetry={load}
            />
          ) : requests.length === 0 ? (
            <p className="px-gutter-lg py-6 font-body text-body-sm text-secondary-text">
              No donation requests yet.
            </p>
          ) : (
            <div className="divide-y divide-outline">
              {requests.map((request) => (
                <div
                  key={request._id}
                  className="flex items-center justify-between gap-gutter-md px-gutter-lg py-3.5"
                >
                  <div>
                    <p className="font-body text-body-md font-medium text-on-surface">
                      {request.recipientName}
                    </p>
                    <p className="font-body text-body-sm text-secondary-text">
                      {request.recipientDistrict}, {request.recipientUpazila} ·{" "}
                      {formatDate(request.donationDate)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-md bg-primary-container px-2.5 py-0.5 font-headline text-label-md tabular-nums text-on-primary-container">
                      {request.bloodGroup}
                    </span>
                    <StatusBadge status={request.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Users (5/12) — admin only (GET /users is admin-scoped) */}
        <section className="overflow-hidden rounded-card border border-outline bg-surface shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between border-b border-outline px-gutter-lg py-gutter-md">
            <h2 className="font-headline text-title-md text-on-surface">Recent Users</h2>
            <Link
              href="/dashboard/all-users"
              className="font-label text-label-md text-primary hover:underline"
            >
              Manage users
            </Link>
          </div>

          {loading ? (
            <ListSkeleton />
          ) : errors.users ? (
            <ErrorState title="Couldn't load users" message={errors.users} onRetry={load} />
          ) : users.length === 0 ? (
            <p className="px-gutter-lg py-6 font-body text-body-sm text-secondary-text">
              No users yet.
            </p>
          ) : (
            <div className="divide-y divide-outline">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-gutter-sm px-gutter-lg py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {u.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={u.image}
                        alt=""
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-container font-headline text-label-md text-on-primary-container">
                        {u.name?.charAt(0)?.toUpperCase() || "?"}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-body text-body-sm font-medium text-on-surface">
                        {u.name}
                      </p>
                      <p className="truncate font-body text-label-md text-secondary-text">
                        {u.email}
                      </p>
                    </div>
                  </div>
                  <UserPill user={u} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </OverviewHome>
  );
}

/** Export pill styles: status first, then role (tertiary container). */
function UserPill({ user }) {
  if (user.status === "blocked") return <StatusBadge status="blocked" />;
  if (user.role === "volunteer" || user.role === "admin") {
    return (
      <span className="shrink-0 rounded-full bg-tertiary-container px-2.5 py-0.5 font-label text-label-md capitalize text-on-tertiary-container">
        {user.role}
      </span>
    );
  }
  return <StatusBadge status="active" />;
}

function ListSkeleton() {
  return (
    <div className="divide-y divide-outline">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex animate-pulse items-center justify-between gap-gutter-md px-gutter-lg py-3.5"
        >
          <div className="flex flex-col gap-2">
            <div className="h-4 w-32 rounded bg-surface-container" />
            <div className="h-3 w-44 rounded bg-surface-container" />
          </div>
          <div className="h-5 w-16 rounded-full bg-surface-container" />
        </div>
      ))}
    </div>
  );
}
