"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import DonationRequestForm from "@/components/dashboard/DonationRequestForm";
import ErrorState from "@/components/ErrorState";
import LoadingState from "@/components/LoadingState";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * Edit Donation Request (assignment 10) — rebuilt from
 * bloodbridge_edit_donation_request/code.html.
 *
 * Loads the request with GET /donations/:id to prefill, then PATCHes the
 * nine editable fields. The API only allows edits while the request is
 * pending (OPEN_QUESTIONS Q4): a request that was accepted/completed/canceled
 * in the meantime shows a locked notice instead of the form.
 */
const STATUS_NOTES = {
  inprogress: "A donor has already accepted this request, so its details are locked.",
  done: "This request has been completed.",
  canceled: "This request was canceled.",
};

export default function EditDonationRequestPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [request, setRequest] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      await apiFetch(`/api/v1/donations/${id}`, { method: "PATCH", body: values });
      toast.success("Donation request updated.");
      router.push("/dashboard/my-donation-requests");
    } catch (error) {
      if (error.status === 409) {
        // Someone accepted it while we were editing — reload to show the
        // locked state (the form's banner would flash away with it).
        toast.error(error.message);
        load();
        return;
      }
      throw error; // the shared form renders 400 field errors / banner
    } finally {
      setSubmitting(false);
    }
  };

  const header = (
    <div>
      <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
        Edit Donation Request
      </h1>
      <p className="mt-1 font-body text-body-md text-secondary-text">
        {request
          ? `Update recipient, hospital, or schedule details for Request #BB-${String(
              request._id
            )
              .slice(-4)
              .toUpperCase()}.`
          : "Update recipient, hospital, or schedule details."}
      </p>
    </div>
  );

  if (state === "loading") {
    return <LoadingState label="Loading request…" />;
  }

  if (state === "error") {
    return (
      <ErrorState
        title="Couldn't load this request"
        message={errorMessage}
        onRetry={load}
      />
    );
  }

  // Ownership mirrors the backend rule: only the requester or an admin may
  // edit a pending request. A direct URL to someone else's request shows a
  // locked notice instead of a form that would fail with 403.
  const isOwner =
    request.requesterId != null &&
    user?.id != null &&
    String(request.requesterId) === String(user.id);
  if (!isOwner && user?.role !== "admin") {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-gutter-lg">
        {header}
        <section className="flex flex-col items-center gap-gutter-md rounded-card border border-outline bg-surface p-gutter-xl text-center shadow-sm">
          <span className="flex size-16 items-center justify-center rounded-full bg-surface-container">
            <MaterialIcon name="lock" className="text-3xl text-secondary-text" />
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">
            You can&apos;t edit this request
          </h2>
          <p className="max-w-md font-body text-body-sm text-secondary-text">
            Only the requester or an administrator can edit a pending donation
            request.
          </p>
          <div className="flex flex-wrap justify-center gap-gutter-sm">
            <Link
              href={`/donation-requests/${id}`}
              className="rounded-lg border border-outline-strong bg-surface px-gutter-lg py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container"
            >
              View Details
            </Link>
            <Link
              href="/dashboard/my-donation-requests"
              className="rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary hover:opacity-95"
            >
              Back to My Requests
            </Link>
          </div>
        </section>
      </div>
    );
  }

  // Locked: backend 409s edits after acceptance (Q4) — say so up front.
  if (request.status !== "pending") {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-gutter-lg">
        {header}
        <section className="flex flex-col items-center gap-gutter-md rounded-card border border-outline bg-surface p-gutter-xl text-center shadow-sm">
          <span className="flex size-16 items-center justify-center rounded-full bg-surface-container">
            <MaterialIcon name="lock" className="text-3xl text-secondary-text" />
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">
            This request can no longer be edited
          </h2>
          <p className="max-w-md font-body text-body-sm text-secondary-text">
            {STATUS_NOTES[request.status] ||
              "Only requests that are still pending can be edited."}
          </p>
          <div className="flex flex-wrap justify-center gap-gutter-sm">
            <Link
              href={`/donation-requests/${id}`}
              className="rounded-lg border border-outline-strong bg-surface px-gutter-lg py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container"
            >
              View Details
            </Link>
            <Link
              href="/dashboard/my-donation-requests"
              className="rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary hover:opacity-95"
            >
              Back to My Requests
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-gutter-lg">
      {header}
      <DonationRequestForm
        initialValues={request}
        submitLabel="Update Donation Request"
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
