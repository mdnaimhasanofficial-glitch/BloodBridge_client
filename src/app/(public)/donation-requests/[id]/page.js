"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/datetime";
import { useAuth } from "@/context/AuthContext";
import PrivateRoute from "@/components/guards/PrivateRoute";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatusBadge from "@/components/StatusBadge";
import ErrorState from "@/components/ErrorState";
import LoadingState from "@/components/LoadingState";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * /donation-requests/[id] — rebuilt from
 * bloodbridge_donation_request_details/code.html.
 *
 * Private page (assignment §7): PrivateRoute bounces guests to
 * /login?next=… Data comes from GET /api/v1/donations/:id (authenticated).
 * The Donate modal holds the logged-in user's name/email read-only (as the
 * assignment specifies) and confirms via POST /api/v1/donations/:id/accept:
 *   403 → requester cannot accept own request
 *   409 → already accepted by someone else (details are refreshed)
 */

const GROUP_NAMES = {
  "A+": "A Positive",
  "A-": "A Negative",
  "B+": "B Positive",
  "B-": "B Negative",
  "AB+": "AB Positive",
  "AB-": "AB Negative",
  "O+": "O Positive",
  "O-": "O Negative",
};

export default function DonationRequestDetailsPage() {
  // This is a dynamic route: URL data (usePathname in the guard, useParams
  // below) is unknown while Next prerenders the static shell. Suspense lets
  // the shell ship the loading state and resolves the real values at request
  // time (Next instant-navigation rule — see nextjs.org/docs/messages/
  // blocking-prerender-client-hook).
  return (
    <Suspense fallback={<LoadingState label="Loading request…" />}>
      <PrivateRoute>
        <DetailsContent />
      </PrivateRoute>
    </Suspense>
  );
}

function DetailsContent() {
  const { id } = useParams();
  const { user } = useAuth();

  const [request, setRequest] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState("");
  const [justConfirmed, setJustConfirmed] = useState(false);
  const [pendingStatus, setPendingStatus] = useState(null); // "done" | "canceled"
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const load = useCallback(async () => {
    setState("loading");
    try {
      const { data } = await apiFetch(`/api/v1/donations/${id}`);
      setRequest(data);
      setState("ready");
    } catch (error) {
      setErrorMessage(error.message);
      setState("error");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAccept = async (event) => {
    event.preventDefault();
    setConfirmError("");
    setConfirming(true);
    try {
      await apiFetch(`/api/v1/donations/${id}/accept`, { method: "POST" });
      setModalOpen(false);
      setJustConfirmed(true);
      await load(); // status → inprogress (+ donor fields)
    } catch (error) {
      setConfirmError(error.message);
      if (error.status === 409) {
        // Someone else accepted first — show the truth immediately.
        setModalOpen(false);
        await load();
      }
    } finally {
      setConfirming(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!pendingStatus) return;
    setUpdatingStatus(true);
    try {
      await apiFetch(`/api/v1/donations/${id}/status`, {
        method: "PATCH",
        body: { status: pendingStatus },
      });
      toast.success(
        pendingStatus === "done"
          ? "Donation request marked as done."
          : "Donation request canceled."
      );
      setPendingStatus(null);
      await load();
    } catch (error) {
      toast.error(error.message);
      setPendingStatus(null);
      if (error.status === 409) await load();
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (state === "loading") return <LoadingState label="Loading request…" />;

  if (state === "error") {
    return (
      <div className="mx-auto max-w-5xl px-gutter-md py-section-sm sm:px-gutter-lg lg:px-gutter-xl">
        <ErrorState message={errorMessage} title="Request unavailable" onRetry={load} />
      </div>
    );
  }

  const isOwn =
    request?.requesterId != null &&
    user?.id != null &&
    String(request.requesterId) === String(user.id);
  const donorIsMe =
    request?.donorId != null &&
    user?.id != null &&
    String(request.donorId) === String(user.id);
  const canDonate = request.status === "pending" && !isOwn;
  const canUpdateStatus =
    request.status === "inprogress" &&
    (donorIsMe || user.role === "admin" || user.role === "volunteer");
  const showConfirmBanner =
    request.status === "inprogress" && (justConfirmed || donorIsMe);

  const refNumber = `BB-${String(request._id).slice(-4).toUpperCase()}`;
  const pillLabel =
    request.status === "pending" ? "Pending Match" : undefined;

  return (
    <section className="py-section-sm lg:py-gutter-xl">
      <div className="mx-auto flex max-w-5xl flex-col gap-gutter-lg px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
        {/* Back navigation */}
        <div>
          <Link
            href="/donation-requests"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-secondary-text transition-colors hover:text-primary"
          >
            <MaterialIcon name="arrow_back" className="text-body-lg" />
            <span>Back to Pending Requests</span>
          </Link>
        </div>

        {/* Header summary card */}
        <div className="flex flex-col justify-between gap-gutter-lg rounded-card border border-outline bg-surface p-gutter-lg shadow-sm md:flex-row md:items-center sm:p-gutter-xl">
          <div className="flex items-start gap-gutter-md">
            <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-card border border-primary/20 bg-primary-container font-headline text-headline-md tabular-nums text-on-primary-container">
              {request.bloodGroup}
            </span>
            <div>
              <div className="mb-1 flex flex-wrap items-center gap-gutter-sm">
                <StatusBadge status={request.status} label={pillLabel} />
                <span className="tabular-nums font-body text-body-sm text-secondary-text">
                  Request #{refNumber}
                </span>
              </div>
              <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
                {request.recipientName}
              </h1>
              <p className="mt-0.5 font-body text-body-md text-secondary-text">
                {request.hospitalName} · {request.recipientDistrict},{" "}
                {request.recipientUpazila}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-stretch gap-gutter-sm sm:flex-row sm:items-center">
            {canDonate && (
              <button
                type="button"
                onClick={() => {
                  setConfirmError("");
                  setModalOpen(true);
                }}
                className="inline-flex items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-xl py-3.5 font-label text-label-lg text-on-primary shadow-sm transition-opacity duration-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <MaterialIcon name="volunteer_activism" className="text-title-md" />
                <span>Donate</span>
              </button>
            )}
            {canUpdateStatus && (
              <>
                <button
                  type="button"
                  onClick={() => setPendingStatus("done")}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-success-container px-gutter-lg py-3.5 font-label text-label-lg text-on-success-container shadow-sm transition-opacity hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-success"
                >
                  <MaterialIcon name="check_circle" className="text-body-lg" />
                  <span>Mark as Done</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPendingStatus("canceled")}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-danger-container px-gutter-lg py-3.5 font-label text-label-lg text-on-danger-container shadow-sm transition-opacity hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
                >
                  <MaterialIcon name="cancel" className="text-body-lg" />
                  <span>Cancel Request</span>
                </button>
              </>
            )}
            {isOwn && request.status === "pending" && (
              <span className="inline-flex items-center justify-center gap-2 rounded-lg border border-outline bg-surface-container px-gutter-lg py-3.5 font-label text-label-lg text-secondary-text">
                <MaterialIcon name="person" className="text-body-md" />
                You created this request
              </span>
            )}
          </div>
        </div>

        {/* Structured details grid */}
        <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
          {/* Left column */}
          <div className="flex flex-col gap-gutter-lg lg:col-span-8">
            <div className="flex flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:p-gutter-xl">
              <h2 className="border-b border-outline pb-gutter-sm font-headline text-title-lg text-on-surface">
                Recipient &amp; Transfusion Details
              </h2>

              <dl className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2">
                <div>
                  <dt className="mb-1 font-label text-label-md text-secondary-text">
                    Recipient Name
                  </dt>
                  <dd className="font-body text-body-md font-medium text-on-surface">
                    {request.recipientName}
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 font-label text-label-md text-secondary-text">
                    Required Blood Group
                  </dt>
                  <dd className="tabular-nums font-headline text-title-md text-primary">
                    {request.bloodGroup} ({GROUP_NAMES[request.bloodGroup]})
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 font-label text-label-md text-secondary-text">
                    Donation Date
                  </dt>
                  <dd className="tabular-nums font-body text-body-md text-on-surface">
                    {formatDate(request.donationDate)}
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 font-label text-label-md text-secondary-text">
                    Donation Time
                  </dt>
                  <dd className="tabular-nums font-body text-body-md text-on-surface">
                    {formatTime(request.donationTime)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="mb-1 font-label text-label-md text-secondary-text">
                    Hospital Name
                  </dt>
                  <dd className="font-body text-body-md font-medium text-on-surface">
                    {request.hospitalName}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="mb-1 font-label text-label-md text-secondary-text">
                    Full Address
                  </dt>
                  <dd className="font-body text-body-md text-on-surface">
                    {request.fullAddress}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col gap-gutter-sm rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:p-gutter-xl">
              <h2 className="font-headline text-title-lg text-on-surface">
                Request Message
              </h2>
              <p className="max-w-prose font-body text-body-md leading-relaxed text-secondary-text">
                {request.requestMessage}
              </p>
            </div>
          </div>

          {/* Right column */}
          <aside className="flex flex-col gap-gutter-lg lg:col-span-4">
            <div className="flex flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm">
              <h2 className="border-b border-outline pb-gutter-sm font-headline text-title-md text-on-surface">
                Requester Information
              </h2>
              <div className="flex items-center gap-gutter-sm">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-tertiary-container font-headline text-title-md text-tertiary">
                  {request.requesterName?.charAt(0)?.toUpperCase() || "?"}
                </div>
                <div>
                  <p className="font-headline text-title-md text-on-surface">
                    {request.requesterName}
                  </p>
                </div>
              </div>
              {request.requesterEmail && (
                <div className="flex flex-col gap-gutter-sm pt-gutter-xs text-body-sm">
                  <div className="flex items-center gap-2 text-on-surface">
                    <MaterialIcon
                      name="mail"
                      className="text-body-md text-secondary-text"
                    />
                    <span className="break-all">{request.requesterEmail}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-gutter-sm rounded-card border border-outline bg-tertiary-container p-gutter-lg">
              <div className="flex items-center gap-2 text-on-tertiary-container">
                <MaterialIcon name="verified_user" className="text-title-md" />
                <h3 className="font-headline text-title-md">Donor Eligibility</h3>
              </div>
              <p className="font-body text-body-sm text-on-tertiary-container">
                Confirming this donation reserves the slot and notifies the
                hospital coordinator immediately.
              </p>
            </div>
          </aside>
        </div>

        {/* Confirmation banner (export markup) */}
        {showConfirmBanner && (
          <div
            role="status"
            className="flex items-center justify-between gap-gutter-md rounded-card border border-success/30 bg-success-container p-gutter-lg text-on-success-container"
          >
            <div className="flex items-center gap-gutter-sm">
              <MaterialIcon name="check_circle" className="text-title-lg" />
              <div>
                <p className="font-headline text-title-md">Donation Confirmed</p>
                <p className="font-body text-body-sm">
                  Thank you, {user.name}. The requester and hospital coordinator
                  have been notified.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ---------- Donate confirmation modal ---------- */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="donate-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="flex w-full max-w-md flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-lg sm:p-gutter-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div>
                <h2
                  id="donate-modal-title"
                  className="font-headline text-title-lg text-on-surface"
                >
                  Confirm Blood Donation
                </h2>
                <p className="mt-1 font-body text-body-sm text-secondary-text">
                  Review your donor details before confirming for{" "}
                  {request.recipientName} ({request.bloodGroup}).
                </p>
              </div>
              <button
                type="button"
                aria-label="Close confirmation modal"
                onClick={() => setModalOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-outline text-secondary-text hover:bg-surface-container hover:text-on-surface"
              >
                <MaterialIcon name="close" />
              </button>
            </div>

            <form onSubmit={handleAccept} className="flex flex-col gap-gutter-md pt-gutter-xs">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">
                  Donor Name
                </span>
                <input
                  type="text"
                  readOnly
                  value={user.name || ""}
                  className="w-full cursor-not-allowed rounded-lg border border-outline bg-surface-container px-gutter-md py-3 font-body text-body-md text-on-surface"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">
                  Donor Email
                </span>
                <input
                  type="email"
                  readOnly
                  value={user.email || ""}
                  className="w-full cursor-not-allowed rounded-lg border border-outline bg-surface-container px-gutter-md py-3 font-body text-body-md text-on-surface"
                />
              </label>

              {/* 403 (own request) / 409 (already accepted) / network */}
              {confirmError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg bg-danger-container p-gutter-md font-body text-body-sm text-on-danger-container"
                >
                  <MaterialIcon name="error" className="text-body-md" />
                  <span>{confirmError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-gutter-sm border-t border-outline pt-gutter-sm">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-outline-strong px-gutter-md py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={confirming}
                  className="rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary hover:opacity-95 disabled:pointer-events-none disabled:opacity-50"
                >
                  {confirming ? "Confirming…" : "Confirm Donation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------- Status confirmation (assigned donor / staff) ---------- */}
      <ConfirmDialog
        open={pendingStatus != null}
        onOpenChange={(open) => {
          if (!open && !updatingStatus) setPendingStatus(null);
        }}
        title={
          pendingStatus === "done"
            ? "Mark this donation as done?"
            : "Cancel this donation request?"
        }
        description={
          pendingStatus === "done"
            ? `${request.recipientName}'s request will be marked as done. This cannot be undone.`
            : `${request.recipientName}'s request will be marked as canceled. This cannot be undone.`
        }
        confirmLabel={pendingStatus === "done" ? "Mark Done" : "Cancel Request"}
        danger={pendingStatus === "canceled"}
        loading={updatingStatus}
        onConfirm={handleStatusUpdate}
      />
    </section>
  );
}
