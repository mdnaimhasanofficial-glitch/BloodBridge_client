"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import MaterialIcon from "@/components/MaterialIcon";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * "Latest Pending Requests" preview — real data from
 * GET /api/v1/donations/public (pending only, newest first; first 3 shown).
 * Loading / error / empty states until the backend Phase-4 module ships.
 */

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "YYYY-MM-DD" → "Dec 18, 2026" (parsed as local date, no tz shift). */
function formatDate(value) {
  const [y, m, d] = String(value || "").split("-");
  if (!y || !m || !d) return value;
  return `${MONTHS[Number(m) - 1]} ${Number(d)}, ${y}`;
}

/** "HH:mm" → "10:30 AM". */
function formatTime(value) {
  const [hRaw, m = "00"] = String(value || "").split(":");
  const hour = Number(hRaw);
  if (Number.isNaN(hour)) return value;
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${m} ${suffix}`;
}

export default function LatestRequests() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState("");

  const load = useCallback(async () => {
    setState("loading");
    try {
      const { data } = await apiFetch("/api/v1/donations/public", { auth: false });
      setItems((data?.items || []).slice(0, 3));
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
    <section className="border-b border-outline bg-surface-ivory py-section-sm lg:py-section-lg">
      <div className="mx-auto max-w-7xl px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
        <div className="mb-gutter-xl flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end">
          <div>
            <h2 className="mb-gutter-sm font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
              Latest Pending Requests
            </h2>
            <p className="font-body text-body-md text-secondary-text">
              Urgent public requests waiting for an eligible donor match.
            </p>
          </div>
          <Link
            href="/donation-requests"
            className="inline-flex shrink-0 items-center justify-center gap-gutter-sm rounded-lg border border-outline-strong bg-surface px-gutter-lg py-2.5 font-label text-label-lg text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary hover:bg-primary hover:text-on-primary"
          >
            <span>View All Requests</span>
          </Link>
        </div>

        {state === "loading" && (
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex h-full flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm"
              >
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="mt-2 h-4 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </div>
        )}

        {state === "error" && (
          <ErrorState message={errorMessage} onRetry={load} title="Couldn't load requests" />
        )}

        {state === "ready" && items.length === 0 && (
          <EmptyState
            icon="bloodtype"
            title="No Pending Requests Right Now"
            hint="There are no public blood requests waiting for a donor match at the moment. Check back soon — or create a request yourself."
            action={
              <Link href="/register" className="btn-primary">
                Join as Donor
              </Link>
            }
          />
        )}

        {state === "ready" && items.length > 0 && (
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
            {items.map((request) => (
              <article
                key={request._id}
                className="flex h-full flex-col justify-between gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm"
              >
                <header className="flex items-start justify-between gap-gutter-md">
                  <div>
                    <h3 className="font-headline text-title-md text-on-surface">
                      {request.recipientName}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 font-body text-body-sm text-secondary-text">
                      <MaterialIcon name="location_on" className="text-body-md" />
                      <span>
                        {request.recipientDistrict}, {request.recipientUpazila}
                      </span>
                    </p>
                  </div>
                  <span className="inline-flex items-center justify-center rounded-md border border-primary/20 bg-primary-container px-3 py-1 font-headline text-title-md tabular-nums text-on-primary-container">
                    {request.bloodGroup}
                  </span>
                </header>

                <div className="flex justify-between border-t border-outline pt-gutter-sm text-body-sm text-secondary-text">
                  <span className="flex items-center gap-1.5">
                    <MaterialIcon name="calendar_today" className="text-body-md" />
                    <span className="tabular-nums">{formatDate(request.donationDate)}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MaterialIcon name="schedule" className="text-body-md" />
                    <span className="tabular-nums">{formatTime(request.donationTime)}</span>
                  </span>
                </div>

                <footer>
                  <Link
                    href={`/donation-requests/${request._id}`}
                    className="inline-flex w-full items-center justify-center rounded-lg border border-outline-strong bg-surface-container px-gutter-md py-2.5 font-label text-label-lg text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary hover:bg-primary hover:text-on-primary"
                  >
                    <span>View Details</span>
                  </Link>
                </footer>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
