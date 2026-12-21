"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import RequestsTable from "@/components/dashboard/RequestsTable";
import ErrorState from "@/components/ErrorState";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * Donor dashboard home (assignment 4.1) — rebuilt from
 * bloodbridge_donor_dashboard_home/code.html:
 *  - welcome card with the logged-in user's name
 *  - "Recent Donation Requests": GET /donations/mine?limit=3 (tabular).
 *    Per the assignment the whole section is HIDDEN when the donor has no
 *    requests yet (the export's empty-state card is a design demo toggle —
 *    see docs/DESIGN_GAPS.md).
 */
export default function DonorHome() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState("");

  const load = useCallback(async () => {
    setState("loading");
    try {
      const { data } = await apiFetch("/api/v1/donations/mine?limit=3");
      setRequests(data?.items || []);
      setState("ready");
    } catch (error) {
      setErrorMessage(error.message);
      setState("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      {/* Welcome section (export markup) */}
      <section className="flex flex-col justify-between gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:flex-row sm:items-center sm:p-gutter-xl">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            Welcome back, {user.name}!
          </h1>
          <p className="mt-1 font-body text-body-md text-secondary-text">
            Your kindness can make a difference today.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-gutter-sm">
          <Link
            href="/dashboard/create-donation-request"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary transition-opacity duration-state-change hover:opacity-95"
          >
            <MaterialIcon name="add" className="text-body-lg" />
            <span>Create Request</span>
          </Link>
        </div>
      </section>

      {/* Loading: table-shaped skeleton */}
      {state === "loading" && (
        <section className="overflow-hidden rounded-card border border-outline bg-surface shadow-sm">
          <div className="border-b border-outline px-gutter-lg py-gutter-md">
            <div className="h-5 w-56 animate-pulse rounded bg-surface-container" />
          </div>
          <div className="divide-y divide-outline">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex animate-pulse items-center gap-gutter-lg px-gutter-lg py-5">
                <div className="h-4 w-40 rounded bg-surface-container" />
                <div className="h-4 w-32 rounded bg-surface-container" />
                <div className="h-4 w-24 rounded bg-surface-container" />
                <div className="h-4 w-20 rounded bg-surface-container" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Error (G9) */}
      {state === "error" && (
        <ErrorState
          title="Couldn't load your requests"
          message={errorMessage}
          onRetry={load}
        />
      )}

      {/* Recent requests — hidden entirely when the donor has none (assignment) */}
      {state === "ready" && requests.length > 0 && (
        <section className="overflow-hidden rounded-card border border-outline bg-surface shadow-sm">
          <div className="flex flex-col justify-between gap-gutter-sm border-b border-outline px-gutter-lg py-gutter-md sm:flex-row sm:items-center">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">
                Recent Donation Requests
              </h2>
              <p className="font-body text-body-sm text-secondary-text">
                Your three most recent requests and live donor status
              </p>
            </div>
            <Link
              href="/dashboard/my-donation-requests"
              className="inline-flex shrink-0 items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
            >
              <span>View All My Requests</span>
              <MaterialIcon name="arrow_forward" className="text-body-md" />
            </Link>
          </div>

          {/* Own requests: the requester cannot accept/update their own request
              (backend 403), so Done/Cancel are reserved for staff tables. */}
          <RequestsTable requests={requests} onChanged={load} canStatus={false} />
        </section>
      )}
    </>
  );
}
