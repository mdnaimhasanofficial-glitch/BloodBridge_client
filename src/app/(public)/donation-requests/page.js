"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import { apiFetch } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/datetime";
import { useAuth } from "@/context/AuthContext";
import { BLOOD_GROUPS, DISTRICTS } from "@/lib/bangladesh";
import ErrorState from "@/components/ErrorState";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * /donation-requests — rebuilt from bloodbridge_donation_requests/code.html.
 *
 * Real data: GET /api/v1/donations/public?bloodGroup=&district= (pending
 * only, newest first). Blood group + district filters go to the server;
 * the "Recipient or upazila" box filters the loaded list client-side (the
 * API has no text-search parameter).
 *
 * "View Details" opens the export's detail modal — public visitors cannot
 * open the private details page (GET /donations/:id requires a session), so
 * the modal's CTA sends them to Login (as exported); signed-in users get
 * "View Full Details" instead (documented in docs/DESIGN_GAPS.md).
 */

function DonationRequestsPage({ initialGroup = "all" }) {
  const { user } = useAuth();

  const [filters, setFilters] = useState({
    bloodGroup: initialGroup,
    district: "all",
    query: "",
  });
  const [items, setItems] = useState([]);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState("");
  const [selected, setSelected] = useState(null); // request shown in modal
  const requestIdRef = useRef(0);

  const load = useCallback(async (bloodGroup, district) => {
    const requestId = ++requestIdRef.current;
    setState("loading");
    const params = new URLSearchParams();
    if (bloodGroup !== "all") params.set("bloodGroup", bloodGroup);
    if (district !== "all") params.set("district", district);
    const qs = params.toString();
    try {
      const { data } = await apiFetch(
        `/api/v1/donations/public${qs ? `?${qs}` : ""}`,
        { auth: false }
      );
      if (requestId !== requestIdRef.current) return;
      setItems(data?.items || []);
      setState("ready");
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      setErrorMessage(error.message);
      setState("error");
    }
  }, []);

  // Server-side filters trigger a refetch (export applies them live).
  useEffect(() => {
    load(filters.bloodGroup, filters.district);
  }, [load, filters.bloodGroup, filters.district]);

  // Client-side text filter over the loaded list.
  const query = filters.query.trim().toLowerCase();
  const visible = query
    ? items.filter((r) =>
        `${r.recipientName} ${r.recipientUpazila} ${r.recipientDistrict}`
          .toLowerCase()
          .includes(query)
      )
    : items;

  const resetFilters = () => {
    setFilters({ bloodGroup: "all", district: "all", query: "" });
    // effect refetches with "all"
  };

  const selectClass =
    "w-full rounded-lg border border-outline-strong bg-surface px-gutter-md py-2.5 font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary";

  return (
    <section className="py-section-sm lg:py-gutter-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
        {/* ---------- Page header & filter bar ---------- */}
        <div className="flex flex-col justify-between gap-gutter-lg lg:flex-row lg:items-end">
          <div>
            <span className="mb-gutter-sm inline-flex items-center gap-1.5 rounded-full bg-warning-container px-3 py-1 font-label text-label-md text-on-warning-container">
              <MaterialIcon name="pending_actions" className="text-body-sm" />
              <span>Pending Requests Only</span>
            </span>
            <h1 className="mb-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
              Public Donation Requests
            </h1>
            <p className="max-w-prose font-body text-body-md text-secondary-text">
              Showing verified pending blood requests awaiting an eligible
              donor match.
            </p>
          </div>

          <div className="grid w-full grid-cols-1 gap-gutter-sm sm:grid-cols-3 lg:w-auto">
            <select
              aria-label="Filter by blood group"
              value={filters.bloodGroup}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  bloodGroup: event.target.value,
                }))
              }
              className={selectClass}
            >
              <option value="all">All Blood Groups</option>
              {BLOOD_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by district"
              value={filters.district}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  district: event.target.value,
                }))
              }
              className={selectClass}
            >
              <option value="all">All Districts</option>
              {DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>

            <div className="relative flex items-center">
              <MaterialIcon
                name="search"
                className="pointer-events-none absolute left-3 text-body-lg text-secondary-text"
              />
              <input
                type="search"
                placeholder="Recipient or upazila..."
                aria-label="Search recipient or upazila"
                value={filters.query}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    query: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-outline-strong bg-surface py-2.5 pl-10 pr-gutter-md font-body text-body-sm text-on-surface placeholder:text-secondary-text focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        {/* ---------- Loading ---------- */}
        {state === "loading" && (
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex animate-pulse flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg"
              >
                <div className="h-5 w-40 rounded bg-surface-container" />
                <div className="h-4 w-28 rounded bg-surface-container" />
                <div className="mt-2 h-10 rounded-lg bg-surface-container" />
              </div>
            ))}
          </div>
        )}

        {/* ---------- Error (G9) ---------- */}
        {state === "error" && (
          <ErrorState
            message={errorMessage}
            title="Couldn't load donation requests"
            onRetry={() => load(filters.bloodGroup, filters.district)}
          />
        )}

        {/* ---------- Grid ---------- */}
        {state === "ready" && visible.length > 0 && (
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
            {visible.map((request) => (
              <article
                key={request._id}
                className="flex h-full flex-col justify-between gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm"
              >
                <header className="flex items-start justify-between gap-gutter-md">
                  <div>
                    <h2 className="font-headline text-title-md text-on-surface">
                      {request.recipientName}
                    </h2>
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
                    <span className="tabular-nums">
                      {formatDate(request.donationDate)}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MaterialIcon name="schedule" className="text-body-md" />
                    <span className="tabular-nums">
                      {formatTime(request.donationTime)}
                    </span>
                  </span>
                </div>

                <footer>
                  <button
                    type="button"
                    onClick={() => setSelected(request)}
                    className="inline-flex w-full items-center justify-center rounded-lg border border-outline-strong bg-surface-container px-gutter-md py-2.5 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:border-primary hover:bg-primary hover:text-on-primary"
                  >
                    <span>View Details</span>
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}

        {/* ---------- Empty ---------- */}
        {state === "ready" && visible.length === 0 && (
          <div className="mx-auto flex max-w-lg flex-col items-center gap-gutter-md rounded-card border border-outline bg-surface p-gutter-xl text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-surface-container text-secondary-text">
              <MaterialIcon name="search_off" className="text-headline-md" />
            </span>
            <h2 className="font-headline text-title-lg text-on-surface">
              No matching pending requests
            </h2>
            <p className="font-body text-body-md text-secondary-text">
              Try clearing your blood group or district filter to see all
              active public requests.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* ---------- Detail modal (export markup) ---------- */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-name"
          onClick={() => setSelected(null)}
        >
          <div
            className="flex w-full max-w-lg flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-lg sm:p-gutter-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center justify-center rounded-md bg-primary px-3.5 py-1.5 font-headline text-title-md tabular-nums text-on-primary">
                  {selected.bloodGroup}
                </span>
                <div>
                  <h2
                    id="modal-name"
                    className="font-headline text-title-lg text-on-surface"
                  >
                    {selected.recipientName}
                  </h2>
                  <p className="font-body text-body-sm text-secondary-text">
                    {selected.recipientDistrict}, {selected.recipientUpazila}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close details"
                onClick={() => setSelected(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline text-secondary-text hover:bg-surface-container hover:text-on-surface"
              >
                <MaterialIcon name="close" />
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm rounded-lg border border-outline bg-surface-ivory p-gutter-md text-body-sm">
              {selected.hospitalName && (
                <div className="flex justify-between">
                  <span className="text-secondary-text">Hospital</span>
                  <span className="text-right font-label text-on-surface">
                    {selected.hospitalName}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-secondary-text">Donation Date</span>
                <span className="tabular-nums font-label text-on-surface">
                  {formatDate(selected.donationDate)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary-text">Donation Time</span>
                <span className="tabular-nums font-label text-on-surface">
                  {formatTime(selected.donationTime)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-outline-strong px-gutter-md py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container"
              >
                Close
              </button>
              {user ? (
                <Link
                  href={`/donation-requests/${selected._id}`}
                  className="rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary hover:opacity-95"
                >
                  View Full Details
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary hover:opacity-95"
                >
                  Login to Respond
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * Homepage availability cards link here with `?group=A+` — prefill the blood
 * group filter from that query param (keyed so client-side navigation to a
 * different group remounts with fresh state). useSearchParams sits inside the
 * required Suspense boundary (cacheComponents / instant navigation).
 */
function DonationRequestsWithParams() {
  const searchParams = useSearchParams();
  const group = searchParams.get("group");
  const initialGroup = BLOOD_GROUPS.includes(group) ? group : "all";

  return (
    <DonationRequestsPage key={initialGroup} initialGroup={initialGroup} />
  );
}

function DonationRequestsFallback() {
  return (
    <section className="py-section-sm lg:py-gutter-xl">
      <div
        aria-label="Loading donation requests"
        className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-lg px-gutter-md sm:px-gutter-lg md:grid-cols-2 lg:grid-cols-3 lg:px-gutter-xl"
      >
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex animate-pulse flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg"
          >
            <div className="h-5 w-40 rounded bg-surface-container" />
            <div className="h-4 w-28 rounded bg-surface-container" />
            <div className="mt-2 h-10 rounded-lg bg-surface-container" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function DonationRequestsRoute() {
  return (
    <Suspense fallback={<DonationRequestsFallback />}>
      <DonationRequestsWithParams />
    </Suspense>
  );
}
