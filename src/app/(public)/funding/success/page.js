"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { apiFetch } from "@/lib/api";
import PrivateRoute from "@/components/guards/PrivateRoute";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * Stripe Checkout success_url target (PAYMENT_STRIPE.md).
 *
 * The browser never marks a contribution as succeeded. This page sends the
 * `session_id` from Stripe's redirect to the backend, which verifies payment
 * state directly with Stripe (server-side) before the fund record can move
 * from `pending` to `succeeded`. The webhook remains the primary server-to-
 * server confirmation path; this is the redirect-time fallback.
 */

const VIEWS = {
  checking: {
    icon: "progress_activity",
    iconClass: "animate-spin",
    tone: "bg-info-container text-on-info-container",
    title: "Confirming Payment",
    body: "Checking your payment status with Stripe. Please wait a moment.",
  },
  succeeded: {
    icon: "check_circle",
    iconClass: "",
    tone: "bg-success-container text-on-success-container",
    title: "Payment Confirmed",
    body: "Stripe confirmed your payment and your contribution has been marked as succeeded.",
  },
  pending: {
    icon: "hourglass_top",
    iconClass: "",
    tone: "bg-info-container text-on-info-container",
    title: "Payment Submitted",
    body: "Stripe has not confirmed this payment yet. If you completed checkout, wait a moment and check again.",
  },
  canceled: {
    icon: "cancel",
    iconClass: "",
    tone: "bg-warning-container text-on-warning-container",
    title: "Payment Canceled",
    body: "This checkout session expired or was canceled. No contribution was marked as succeeded.",
  },
  failed: {
    icon: "error",
    iconClass: "",
    tone: "bg-danger-container text-on-danger-container",
    title: "Payment Not Completed",
    body: "Stripe did not confirm this payment. No contribution was marked as succeeded.",
  },
  error: {
    icon: "error",
    iconClass: "",
    tone: "bg-danger-container text-on-danger-container",
    title: "Could Not Verify Payment",
    body: "We could not check the payment status right now. Your funding record is safe — try again or check the funding history.",
  },
};

export default function FundingSuccessPage() {
  return (
    <PrivateRoute>
      <FundingSuccessContent />
    </PrivateRoute>
  );
}

function FundingSuccessContent() {
  const [status, setStatus] = useState("checking");
  const [errorMessage, setErrorMessage] = useState("");
  const [hasSession, setHasSession] = useState(true);

  const verify = useCallback(async () => {
    const sessionId = new URLSearchParams(window.location.search).get("session_id");
    if (!sessionId) {
      setHasSession(false);
      setStatus("pending");
      return;
    }

    setHasSession(true);
    setStatus("checking");
    setErrorMessage("");

    try {
      const { data } = await apiFetch("/api/v1/funding/confirm", {
        method: "POST",
        body: { sessionId },
      });
      setStatus(data?.status || "pending");
    } catch (error) {
      if (error?.status === 401) {
        setStatus("error");
        setErrorMessage("Please sign in again to verify this payment.");
        return;
      }
      setStatus("error");
      setErrorMessage(error?.message || "");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- verify() owns the request state machine
    verify();
  }, [verify]);

  const view = VIEWS[status] || VIEWS.pending;
  const body = status === "error" && errorMessage ? errorMessage : view.body;

  return (
    <section className="py-section-sm lg:py-gutter-xl">
      <div className="mx-auto max-w-xl px-gutter-md sm:px-gutter-lg">
        <div
          aria-live="polite"
          className="flex flex-col items-center gap-gutter-md rounded-card border border-outline bg-surface p-gutter-xl text-center shadow-sm"
        >
          <span
            className={`inline-flex h-16 w-16 items-center justify-center rounded-full ${view.tone}`}
          >
            <MaterialIcon
              name={view.icon}
              className={`text-headline-md ${view.iconClass}`}
            />
          </span>
          <div className="flex max-w-md flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg-mobile text-on-surface">
              {view.title}
            </h1>
            <p className="font-body text-body-md text-secondary-text">{body}</p>
            {status === "succeeded" && (
              <p className="font-body text-body-sm text-secondary-text">
                The funding history now shows this contribution as succeeded.
              </p>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-gutter-sm">
            <Link
              href="/funding"
              className="inline-flex items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary shadow-sm transition-opacity hover:opacity-95"
            >
              <MaterialIcon name="receipt_long" className="text-body-md" />
              View Funding History
            </Link>
            {(status === "pending" || status === "error") && hasSession && (
              <button
                type="button"
                onClick={verify}
                className="rounded-lg border border-outline-strong px-gutter-lg py-2.5 font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container"
              >
                Check Again
              </button>
            )}
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg border border-outline-strong px-gutter-lg py-2.5 font-label text-label-lg text-on-surface transition-colors hover:bg-surface-container"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
