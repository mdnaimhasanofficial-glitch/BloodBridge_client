"use client";

import { useCallback, useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import PrivateRoute from "@/components/guards/PrivateRoute";
import RequestsTable from "@/components/dashboard/RequestsTable";
import VolunteerRequests from "@/components/dashboard/VolunteerRequests";
import FilterTabs from "@/components/FilterTabs";
import Pagination from "@/components/Pagination";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";

/**
 * All Blood Donation Requests (assignment 4.2 — screen
 * bloodbridge_admin_all_donation_requests, also the volunteer list):
 *  - status filter tabs → server-side ?status= on GET /donations/all
 *  - pagination → ?page=&limit= + meta
 *  - actions come from RequestsTable with role-based permission props:
 *      admin    → Accept, Done/Cancel, Edit (while pending), Delete
 *      volunteer → Done/Cancel + View only (design screen 17)
 *
 * Route-guarded for UX only — the backend re-checks role and ownership on
 * every request (ROLE_PERMISSION_MATRIX rows 21–26).
 *
 * Volunteers get their own screen 17 view (VolunteerRequests): Banner +
 * "Donation Status Coordination" + status-select table, no admin actions.
 */
const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

const PAGE_SIZE = 10;

export default function AllBloodDonationRequestsPage() {
  return (
    <PrivateRoute roles={["admin", "volunteer"]}>
      <AllRequests />
    </PrivateRoute>
  );
}

function AllRequests() {
  const { user } = useAuth();

  // Each role has its own exported screen: admin (15) / volunteer (17).
  if (user?.role === "volunteer") return <VolunteerRequests />;

  return <AdminRequests />;
}

function AdminRequests() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [state, setState] = useState("loading"); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState("");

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

  const filtering = status !== "all";

  return (
    <>
      {/* Page header + status tabs (design: screen 15) */}
      <div className="flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            All Donation Requests
          </h1>
          <p className="mt-1 font-body text-body-md text-secondary-text">
            Full administrative control to view, edit, update status, or remove any request.
          </p>
        </div>
        <FilterTabs
          tabs={STATUS_TABS}
          value={status}
          onChange={changeStatus}
          ariaLabel="Filter by status"
        />
      </div>

      {/* Table card + pagination (design: screen 15) */}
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
            title="Couldn't load donation requests"
            message={errorMessage}
            onRetry={load}
          />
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
                <button
                  type="button"
                  onClick={() => changeStatus("all")}
                  className="btn-outline"
                >
                  Clear filters
                </button>
              ) : null
            }
          />
        )}

        {state === "ready" && items.length > 0 && (
          <>
            <RequestsTable
              requests={items}
              onChanged={load}
              canAccept={isAdmin}
              canStatus
              canEdit={isAdmin}
              canDelete={isAdmin}
              actionsLabel={isAdmin ? "Admin Actions" : "Actions"}
            />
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
