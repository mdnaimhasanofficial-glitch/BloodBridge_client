"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import RequestsTable from "@/components/dashboard/RequestsTable";
import FilterTabs from "@/components/FilterTabs";
import Pagination from "@/components/Pagination";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * My Donation Requests (assignment 8) — rebuilt from
 * bloodbridge_my_donation_requests/code.html:
 *  - status filter tabs → server-side ?status= on GET /donations/mine
 *  - pagination → ?page=&limit= + meta (challenge requirement)
 *  - search input filters the loaded page client-side (the API has no
 *    search parameter for /mine — see docs/DESIGN_GAPS.md)
 *  - the table itself reuses the home's RequestsTable (the assignment asks
 *    for "the same content as the recent donation request section table")
 */
const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

const PAGE_SIZE = 10;

export default function MyDonationRequestsPage() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [state, setState] = useState("loading"); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState("");

  const load = useCallback(async () => {
    setState("loading");
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (status !== "all") params.set("status", status);
    try {
      const { data } = await apiFetch(`/api/v1/donations/mine?${params}`);
      setItems(data?.items || []);
      setMeta(data?.meta || { page, limit: PAGE_SIZE, total: 0, totalPages: 1 });
      setState("ready");
    } catch (error) {
      setErrorMessage(error.message);
      setState("error");
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  // Deleting the last row of a page would leave an empty page — step back.
  useEffect(() => {
    if (state === "ready" && items.length === 0 && page > 1) {
      setPage((current) => current - 1);
    }
  }, [state, items.length, page]);

  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  // Client-side search over the rows the API returned for this page.
  const trimmed = query.trim().toLowerCase();
  const visible = trimmed
    ? items.filter((request) =>
        `${request.recipientName} ${request.recipientDistrict} ${request.recipientUpazila}`
          .toLowerCase()
          .includes(trimmed)
      )
    : items;

  const filtering = trimmed || status !== "all";

  return (
    <>
      {/* Page header (export markup) */}
      <div className="flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            My Donation Requests
          </h1>
          <p className="mt-1 font-body text-body-md text-secondary-text">
            Track, filter, and manage every blood donation request you have submitted.
          </p>
        </div>
        <Link
          href="/dashboard/create-donation-request"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary transition-opacity duration-state-change hover:opacity-95"
        >
          <MaterialIcon name="add" className="text-body-lg" />
          <span>Create Donation Request</span>
        </Link>
      </div>

      {/* Status tabs + search (export markup) */}
      <div className="flex flex-col justify-between gap-gutter-md rounded-card border border-outline bg-surface p-gutter-md shadow-sm lg:flex-row lg:items-center">
        <FilterTabs
          tabs={STATUS_TABS}
          value={status}
          onChange={changeStatus}
          ariaLabel="Filter by status"
        />
        <div className="relative flex w-full items-center lg:w-72">
          <MaterialIcon
            name="search"
            className="pointer-events-none absolute left-3 text-body-lg text-secondary-text"
          />
          <input
            type="search"
            placeholder="Search recipient or district..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full rounded-lg border border-outline-strong bg-surface py-2 pl-10 pr-gutter-md font-body text-body-sm text-on-surface placeholder:text-secondary-text focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* Table card + pagination (export markup) */}
      <section className="overflow-hidden rounded-card border border-outline bg-surface shadow-sm">
        {state === "loading" && (
          <div className="divide-y divide-outline">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex animate-pulse items-center gap-gutter-lg px-gutter-lg py-5"
              >
                <div className="h-4 w-36 rounded bg-surface-container" />
                <div className="h-4 w-32 rounded bg-surface-container" />
                <div className="h-4 w-28 rounded bg-surface-container" />
                <div className="h-4 w-20 rounded bg-surface-container" />
              </div>
            ))}
          </div>
        )}

        {state === "error" && (
          <ErrorState
            title="Couldn't load your requests"
            message={errorMessage}
            onRetry={load}
          />
        )}

        {state === "ready" && visible.length === 0 && (
          <EmptyState
            icon={filtering ? "filter_list" : "bloodtype"}
            title={filtering ? "No matching requests" : "No Donation Requests Yet"}
            hint={
              filtering
                ? "Try a different status tab or search term."
                : "Create your first blood donation request and donors can respond to it."
            }
            action={
              filtering ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    changeStatus("all");
                  }}
                  className="btn-outline"
                >
                  Clear filters
                </button>
              ) : (
                <Link href="/dashboard/create-donation-request" className="btn-primary">
                  Create Donation Request
                </Link>
              )
            }
          />
        )}

        {state === "ready" && visible.length > 0 && (
          <>
            {/* Own requests: the requester cannot accept/update their own request
                (backend 403), so Done/Cancel are reserved for staff tables. */}
            <RequestsTable requests={visible} onChanged={load} canStatus={false} />
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              limit={meta.limit}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </>
  );
}
