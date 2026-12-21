"use client";

import Link from "next/link";
import { useState } from "react";

import { apiFetch } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/datetime";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatusBadge from "@/components/StatusBadge";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * The dashboard donation-request table (assignment 4.1 — the donor home
 * shows the 3 most recent rows; My Requests / All Requests reuse it with
 * permission props).
 *
 * Rules (assignment + backend):
 *  - Done / Cancel only while status is inprogress, and only where the
 *    backend allows PATCH /donations/:id/status (assigned donor, admin,
 *    volunteer) — own-request lists pass canStatus={false}
 *  - Accept (admin/volunteer all-requests page) only while pending —
 *    POST /donations/:id/accept
 *  - Edit only while pending (the API 409s edits after acceptance —
 *    OPEN_QUESTIONS Q4)
 *  - Delete always asks for confirmation first
 *  - Donor info (name + email) only shows while inprogress
 */
export default function RequestsTable({
  requests,
  onChanged,
  canStatus = false,
  canEdit = true,
  canDelete = true,
  canAccept = false,
  actionsLabel = "Actions",
}) {
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");

  const runStatus = async (request, status) => {
    setActionError("");
    try {
      await apiFetch(`/api/v1/donations/${request._id}/status`, {
        method: "PATCH",
        body: { status },
      });
      onChanged();
    } catch (error) {
      setActionError(error.message);
    }
  };

  // Admin/volunteer: approve a pending request → inprogress (assigned to
  // whoever clicks — the API rejects the requester accepting their own).
  const runAccept = async (request) => {
    setActionError("");
    try {
      await apiFetch(`/api/v1/donations/${request._id}/accept`, { method: "POST" });
      onChanged();
    } catch (error) {
      setActionError(error.message);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setActionError("");
    try {
      await apiFetch(`/api/v1/donations/${pendingDelete._id}`, {
        method: "DELETE",
      });
      setPendingDelete(null);
      onChanged();
    } catch (error) {
      setActionError(error.message);
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="overflow-x-auto">
      {actionError && (
        <div
          role="alert"
          className="mx-gutter-lg mb-gutter-md flex items-start gap-2 rounded-lg bg-danger-container p-gutter-md font-body text-body-sm text-on-danger-container"
        >
          <MaterialIcon name="error" className="text-body-md" />
          <span>{actionError}</span>
        </div>
      )}

      <table className="w-full min-w-[820px] border-collapse text-left">
        <thead>
          <tr className="border-b border-outline bg-surface-ivory">
            <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
              Recipient
            </th>
            <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
              Location
            </th>
            <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
              Donation Date
            </th>
            <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
              Time
            </th>
            <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
              Blood Group
            </th>
            <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
              Status
            </th>
            <th scope="col" className="px-gutter-md py-3.5 font-label text-label-md text-secondary-text">
              Donor Info
            </th>
            <th
              scope="col"
              className="px-gutter-md py-3.5 text-right font-label text-label-md text-secondary-text"
            >
              {actionsLabel}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline">
          {requests.map((request) => {
            const inprogress = request.status === "inprogress";
            const pending = request.status === "pending";

            return (
              <tr key={request._id} className="transition-colors hover:bg-surface-ivory/50">
                <td className="px-gutter-md py-4 font-body text-body-md font-medium text-on-surface">
                  {request.recipientName}
                </td>
                <td className="px-gutter-md py-4 font-body text-body-sm text-secondary-text">
                  {request.recipientDistrict}, {request.recipientUpazila}
                </td>
                <td className="px-gutter-md py-4 font-body text-body-sm tabular-nums text-on-surface">
                  {formatDate(request.donationDate)}
                </td>
                <td className="px-gutter-md py-4 font-body text-body-sm tabular-nums text-on-surface">
                  {formatTime(request.donationTime)}
                </td>
                <td className="px-gutter-md py-4">
                  <span className="inline-flex items-center justify-center rounded-md bg-primary-container px-2.5 py-0.5 font-headline text-label-lg tabular-nums text-on-primary-container">
                    {request.bloodGroup}
                  </span>
                </td>
                <td className="px-gutter-md py-4">
                  <StatusBadge status={request.status} />
                </td>
                <td className="px-gutter-md py-4 font-body text-body-sm">
                  {inprogress ? (
                    <>
                      <p className="font-medium text-on-surface">{request.donorName}</p>
                      <p className="text-secondary-text">{request.donorEmail}</p>
                    </>
                  ) : (
                    <span className="text-secondary-text">—</span>
                  )}
                </td>
                <td className="px-gutter-md py-4 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    {canAccept && pending && (
                      <button
                        type="button"
                        onClick={() => runAccept(request)}
                        className="rounded-md bg-primary-container px-2.5 py-1 font-label text-label-md text-on-primary-container hover:opacity-90"
                      >
                        Accept
                      </button>
                    )}

                    {canStatus && inprogress && (
                      <>
                        <button
                          type="button"
                          onClick={() => runStatus(request, "done")}
                          className="rounded-md bg-success-container px-2.5 py-1 font-label text-label-md text-on-success-container hover:opacity-90"
                        >
                          Done
                        </button>
                        <button
                          type="button"
                          onClick={() => runStatus(request, "canceled")}
                          className="rounded-md bg-danger-container px-2.5 py-1 font-label text-label-md text-on-danger-container hover:opacity-90"
                        >
                          Cancel
                        </button>
                      </>
                    )}

                    <Link
                      href={`/donation-requests/${request._id}`}
                      aria-label="View"
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-outline text-secondary-text hover:text-primary"
                    >
                      <MaterialIcon name="visibility" className="text-body-md" />
                    </Link>

                    {canEdit && pending && (
                      <Link
                        href={`/dashboard/edit-donation-request/${request._id}`}
                        aria-label="Edit"
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-outline text-secondary-text hover:text-primary"
                      >
                        <MaterialIcon name="edit" className="text-body-md" />
                      </Link>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        aria-label="Delete"
                        onClick={() => setPendingDelete(request)}
                        className="flex h-8 w-8 items-center justify-center rounded-md border border-outline text-danger hover:bg-danger-container"
                      >
                        <MaterialIcon name="delete" className="text-body-md" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Assignment: delete always confirms first */}
      <ConfirmDialog
        open={pendingDelete != null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title="Delete donation request?"
        description={
          pendingDelete
            ? `"${pendingDelete.recipientName}"'s request will be permanently removed. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
