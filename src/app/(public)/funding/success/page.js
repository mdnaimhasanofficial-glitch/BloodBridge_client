"use client";

import Link from "next/link";

import PrivateRoute from "@/components/guards/PrivateRoute";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * Stripe Checkout success_url target (PAYMENT_STRIPE.md).
 *
 * Message-only page: it NEVER marks a contribution as succeeded. The backend
 * webhook verifies Stripe's signature and updates the `funds` record; the
 * real status is shown on /funding.
 */
export default function FundingSuccessPage() {
  return (
    <PrivateRoute>
      <section className="py-section-sm lg:py-gutter-xl">
        <div className="mx-auto max-w-xl px-gutter-md sm:px-gutter-lg">
          <div className="flex flex-col items-center gap-gutter-md rounded-card border border-outline bg-surface p-gutter-xl text-center shadow-sm">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-info-container text-on-info-container">
              <MaterialIcon name="hourglass_top" className="text-headline-md" />
            </span>
            <div className="flex max-w-md flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg-mobile text-on-surface">
                Payment Submitted
              </h1>
              <p className="font-body text-body-md text-secondary-text">
                Your Stripe Checkout session has returned. Your contribution is
                marked as succeeded only after BloodBridge receives and verifies
                Stripe&apos;s payment confirmation on the server.
              </p>
              <p className="font-body text-body-sm text-secondary-text">
                Check the funding history to see the current status. You can
                safely refresh that page at any time.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-gutter-sm">
              <Link
                href="/funding"
                className="inline-flex items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary shadow-sm transition-opacity hover:opacity-95"
              >
                <MaterialIcon name="receipt_long" className="text-body-md" />
                View Funding History
              </Link>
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
    </PrivateRoute>
  );
}
