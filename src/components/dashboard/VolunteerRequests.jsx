"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/datetime";
import FilterTabs from "@/components/FilterTabs";
import Pagination from "@/components/Pagination";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * Volunteer "All Donation Requests" view (assignment §4.3, design screen
 * bloodbridge_volunteer_donation_requests):
 *  - read all requests with the same status filter + pagination as admin
 *  - update status ONLY: the backend allows inprogress → done/canceled
 *    (BUSINESS_LOGIC rule 14), so every other option stays disabled
 *  - no accept / edit / delete controls (admin-only actions)
 *
 * Screen 17's filter tabs are All / Pending / In Progress / Done — no
 * "Canceled" tab (docs/DESIGN_GAPS.md G6); canceled rows are still listed
 * under All.
 */
const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
];

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

// Same semantic *-container pairs used by StatusBadge.
const SELECT_STYLES = {
  pending: "bg-warning-container text-on-warning-container",
  inprogress: "bg-info-container text-on-info-container",
  done: "bg-success-container text-on-success-container",
  canceled: "bg-danger-container text-on-danger-container",
};

const PAGE_SIZE = 10;

export default function VolunteerRequests() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [state, setState] = useState("loading"); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(async () => {
    setState("loading");
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (status !== "all") params.set("status", status);
    try {
      const { data } = await apiFetch(`/api/v1/donations/all?${params}`);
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

  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  const updateStatus = async (request, nextStatus) => {
    if (nextStatus === request.status) return;
    setUpdatingId(request._id);
    try {
      await apiFetch(`/api/v1/donations/${request._id}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      toast.success(`Request marked as ${nextStatus === "done" ? "done" : "canceled"}.`);
      await load();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filtering = status !== "all";

  return (
    <>
      {/* Volunteer Permissions notice (design screen 17) */}
      <div className="flex items-center gap-gutter-sm rounded-card border border-info/25 bg-info-container px-gutter-lg py-gutter-md text-on-info-container">
        <MaterialIcon name="info" className="shrink-0 text-title-md" />
        <p className="font-body text-body-sm">
          <strong>Volunteer Permissions:</strong> You can view, filter, and update donation
          statuses. Editing request details or deleting requests requires Administrator access.
        </p>
      </div>

      {/* Page header + status tabs */}
      <div className="flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            Donation Status Coordination
          </h1>
          <p className="mt-1 font-body text-body-md text-secondary-text">
            Update status as donors are matched and transfusions complete.
          </p>
        </div>
        <FilterTabs
          tabs={STATUS_TABS}
          value={status}
          onChange={changeStatus}
          ariaLabel="Filter by status"
        />
      </div>

      <section className="overflow-hidden rounded-card border border-outline bg-surface shadow-sm">
        {state === "loading" && (
          <div className="divide-y divide-outline">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex animate-pulse items-center gap-gutter-lg px-gutter-lg py-5">
                <div className="h-4 w-36 rounded bg-surface-container" />
                <div className="h-4 w-32 rounded bg-surface-container" />
                <div className="h-4 w-28 rounded bg-surface-container" />
                <div className="h-4 w-20 rounded bg-surface-container" />
              </div>
            ))}
          </div>
        )}

        {state === "error" && (
          <ErrorState title="Couldn't load donation requests" message={errorMessage} onRetry={load} />
        )}

        {state === "ready" && items.length === 0 && (
          <EmptyState
            icon={filtering ? "filter_list" : "bloodtype"}
            title={filtering ? "No matching requests" : "No Donation Requests Yet"}
            hint={
              filtering
                ? "Try a different status tab."
                : "Blood donation requests from donors will appear here."
            }
            action={
              filtering ? (
                <button type="button" onClick={() => changeStatus("all")} className="btn-outline">
                  Clear filters
                </button>
              ) : null
            }
          />
        )}

        {state === "ready" && items.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-outline bg-surface-ivory">
                    <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
                      Recipient
                    </th>
                    <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
                      Location
                    </th>
                    <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
                      Date &amp; Time
                    </th>
                    <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
                      Blood Group
                    </th>
                    <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
                      Update Status
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-md py-3.5 text-right font-label text-label-md text-secondary-text"
                    >
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {items.map((request) => {
                    const canChange = request.status === "inprogress";
                    const busy = updatingId === request._id;
                    return (
                      <tr key={request._id} className="transition-colors hover:bg-surface-ivory/50">
                        <td className="px-gutter-md py-4 font-body text-body-md font-medium text-on-surface">
                          {request.recipientName}
                        </td>
                        <td className="px-gutter-md py-4 font-body text-body-sm text-secondary-text">
                          {request.recipientDistrict}, {request.recipientUpazila}
                        </td>
                        <td className="px-gutter-md py-4 font-body text-body-sm tabular-nums text-on-surface">
                          {formatDate(request.donationDate)} · {formatTime(request.donationTime)}
                        </td>
                        <td className="px-gutter-md py-4">
                          <span className="inline-flex items-center justify-center rounded-md bg-primary-container px-2.5 py-0.5 font-headline text-label-lg tabular-nums text-on-primary-container">
                            {request.bloodGroup}
                          </span>
                        </td>
                        <td className="px-gutter-md py-4">
                          <select
                            aria-label="Update donation status"
                            value={request.status}
                            disabled={!canChange || busy}
                            onChange={(event) => updateStatus(request, event.target.value)}
                            className={`rounded-lg border border-outline-strong px-2.5 py-1 font-label text-label-md disabled:cursor-not-allowed disabled:opacity-70 ${
                              SELECT_STYLES[request.status] || ""
                            }`}
                          >
                            {STATUS_OPTIONS.map((option) => (
                              <option
                                key={option.value}
                                value={option.value}
                                disabled={
                                  option.value !== request.status &&
                                  !(canChange && (option.value === "done" || option.value === "canceled"))
                                }
                              >
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-gutter-md py-4 text-right">
                          <Link
                            href={`/donation-requests/${request._id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-outline px-3 py-1.5 font-label text-label-md text-on-surface hover:bg-surface-container"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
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
