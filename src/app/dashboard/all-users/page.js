"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import PrivateRoute from "@/components/guards/PrivateRoute";
import FilterTabs from "@/components/FilterTabs";
import Pagination from "@/components/Pagination";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * User Management (assignment 4.2 — screen bloodbridge_admin_all_users):
 *  - status filter tabs → server-side ?status= on GET /users
 *  - pagination → ?page=&limit= + meta (documented, API_ENDPOINTS § Users)
 *  - 3-dot row menu → ConfirmDialog → PATCH /users/:id/role or /users/:id/status
 *
 * Menu follows the documented arrows only (VALIDATION.md): donors can be
 * made volunteers or admins, volunteers admins, blocked users only get
 * Unblock. Your own row shows no actions (the API 403s self-block and 409s
 * self role changes). Route-guarded for UX only — every rule is enforced
 * again by the backend on each request.
 */
const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
];

const PAGE_SIZE = 10;

const ROLE_BADGE = {
  donor: "bg-surface-container text-on-surface",
  volunteer: "bg-tertiary-container text-on-tertiary-container",
  admin: "bg-primary-container text-primary",
};

const ACTION_LABELS = {
  volunteer: "Make Volunteer",
  admin: "Make Admin",
  block: "Block User",
  unblock: "Unblock User",
};

// Full class strings — Tailwind can't see interpolated names at build time.
const ACTION_STYLES = {
  volunteer: "text-on-surface hover:bg-surface-container",
  admin: "text-on-surface hover:bg-surface-container",
  block: "text-danger hover:bg-danger-container",
  unblock: "text-success hover:bg-success-container",
};

export default function AllUsersPage() {
  return (
    <PrivateRoute roles={["admin"]}>
      <AllUsers />
    </PrivateRoute>
  );
}

function AllUsers() {
  const { user: me } = useAuth();
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [state, setState] = useState("loading"); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const [pendingAction, setPendingAction] = useState(null); // { key, target }
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    setState("loading");
    const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (status !== "all") params.set("status", status);
    try {
      const { data } = await apiFetch(`/api/v1/users?${params}`);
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

  // Blocking the last row of a page would leave an empty page — step back.
  useEffect(() => {
    if (state === "ready" && items.length === 0 && page > 1) {
      setPage((current) => current - 1);
    }
  }, [state, items.length, page]);

  const changeStatus = (value) => {
    setStatus(value);
    setPage(1);
  };

  /** Only actions the backend documents for this row (never self). */
  const actionsFor = (u) => {
    if (u.id === me?.id) return [];
    if (u.status === "blocked") return ["unblock"];
    const actions = [];
    if (u.role === "donor") actions.push("volunteer");
    if (u.role !== "admin") actions.push("admin");
    actions.push("block");
    return actions;
  };

  const runAction = async () => {
    if (!pendingAction) return;
    const { key, target } = pendingAction;
    setActing(true);
    try {
      if (key === "volunteer" || key === "admin") {
        await apiFetch(`/api/v1/users/${target.id}/role`, {
          method: "PATCH",
          body: { role: key },
        });
        toast.success(
          `${target.name} is now ${key === "admin" ? "an admin" : "a volunteer"}.`
        );
      } else {
        const next = key === "block" ? "blocked" : "active";
        await apiFetch(`/api/v1/users/${target.id}/status`, {
          method: "PATCH",
          body: { status: next },
        });
        toast.success(next === "blocked" ? `${target.name} has been blocked.` : `${target.name} has been unblocked.`);
      }
      setPendingAction(null);
      load();
    } catch (error) {
      setPendingAction(null);
      toast.error(error.message);
    } finally {
      setActing(false);
    }
  };

  const confirmCopy = () => {
    if (!pendingAction) return { title: "", description: "" };
    const { key, target } = pendingAction;
    const name = target.name;
    if (key === "volunteer") return { title: `Make ${name} a Volunteer?`, description: "Volunteers can manage donation requests alongside admins." };
    if (key === "admin") return { title: `Make ${name} an Admin?`, description: "Admins can manage users, roles, and every donation request." };
    if (key === "block") return { title: `Block ${name}?`, description: "Blocked accounts cannot use protected BloodBridge features or dashboard actions. They can sign in, but will see an account-blocked screen until unblocked." };
    return { title: `Unblock ${name}?`, description: "The account will regain access to the dashboard and protected BloodBridge features." };
  };

  const filtering = status !== "all";

  return (
    <>
      {/* Page header + status tabs (design: screen 14) */}
      <div className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            User Management
          </h1>
          <p className="mt-1 font-body text-body-md text-secondary-text">
            Manage donor, volunteer, and admin roles and account access.
          </p>
        </div>
        <FilterTabs
          tabs={STATUS_TABS}
          value={status}
          onChange={changeStatus}
          ariaLabel="Filter by status"
        />
      </div>

      {/* Table card + pagination (design: screen 14) */}
      <section className="overflow-visible rounded-card border border-outline bg-surface shadow-sm">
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
          <ErrorState title="Couldn't load users" message={errorMessage} onRetry={load} />
        )}

        {state === "ready" && items.length === 0 && (
          <EmptyState
            icon={filtering ? "filter_list" : "group"}
            title={filtering ? "No matching users" : "No Users Yet"}
            hint={
              filtering
                ? "Try a different status tab."
                : "Registered users will appear here once they sign up."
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
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-outline bg-surface-ivory">
                    <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
                      User
                    </th>
                    <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
                      Email
                    </th>
                    <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
                      Role
                    </th>
                    <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
                      Status
                    </th>
                    <th scope="col" className="px-gutter-md py-3.5 text-right font-label text-label-md text-secondary-text">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {items.map((u) => {
                    const actions = actionsFor(u);
                    const menuOpen = openMenuId === u.id;

                    return (
                      <tr key={u.id} className="transition-colors hover:bg-surface-ivory/50">
                        <td className="px-gutter-md py-4">
                          <div className="flex items-center gap-3">
                            {u.image ? (
                              <img
                                src={u.image}
                                alt={u.name}
                                className="h-10 w-10 shrink-0 rounded-full border border-outline object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline bg-surface-container font-headline text-label-lg text-secondary-text">
                                {u.name?.charAt(0)?.toUpperCase() || "?"}
                              </div>
                            )}
                            <span className="font-body text-body-md font-medium text-on-surface">
                              {u.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-gutter-md py-4 font-body text-body-sm text-secondary-text">
                          {u.email}
                        </td>
                        <td className="px-gutter-md py-4">
                          <span
                            className={`rounded-md px-2.5 py-0.5 font-label text-label-md ${
                              ROLE_BADGE[u.role] || ROLE_BADGE.donor
                            }`}
                          >
                            {u.role.charAt(0).toUpperCase() + u.role.slice(1)}
                          </span>
                        </td>
                        <td className="px-gutter-md py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 font-label text-label-md ${
                              u.status === "blocked"
                                ? "bg-danger-container text-on-danger-container"
                                : "bg-success-container text-on-success-container"
                            }`}
                          >
                            {u.status === "blocked" ? "Blocked" : "Active"}
                          </span>
                        </td>
                        <td className="relative px-gutter-md py-4 text-right">
                          {actions.length > 0 && (
                            <>
                              <button
                                type="button"
                                aria-label="User actions"
                                aria-expanded={menuOpen}
                                onClick={() => setOpenMenuId(menuOpen ? null : u.id)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-outline text-secondary-text hover:bg-surface-container hover:text-on-surface"
                              >
                                <MaterialIcon name="more_vert" className="text-body-lg" />
                              </button>
                              {menuOpen && (
                                <>
                                  <div
                                    className="fixed inset-0 z-20"
                                    aria-hidden="true"
                                    onClick={() => setOpenMenuId(null)}
                                  />
                                  <div className="absolute right-4 z-30 mt-1 w-44 rounded-lg border border-outline bg-surface py-1 text-left shadow-lg">
                                    {actions.map((key) => (
                                      <button
                                        key={key}
                                        type="button"
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          setPendingAction({ key, target: u });
                                        }}
                                        className={`w-full px-3.5 py-2 text-body-sm ${ACTION_STYLES[key]}`}
                                      >
                                        {ACTION_LABELS[key]}
                                      </button>
                                    ))}
                                  </div>
                                </>
                              )}
                            </>
                          )}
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
              label="users"
              onPageChange={setPage}
            />
          </>
        )}
      </section>

      {/* Confirmation modal (design: screen 14) */}
      <ConfirmDialog
        open={pendingAction != null}
        onOpenChange={(open) => {
          if (!open && !acting) setPendingAction(null);
        }}
        title={confirmCopy().title}
        description={confirmCopy().description}
        confirmLabel={pendingAction ? ACTION_LABELS[pendingAction.key] : "Confirm"}
        danger={pendingAction?.key === "block"}
        loading={acting}
        onConfirm={runAction}
      />
    </>
  );
}
