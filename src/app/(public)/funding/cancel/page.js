"use client";

import Link from "next/link";

import PrivateRoute from "@/components/guards/PrivateRoute";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * Stripe Checkout cancel_url target (PAYMENT_STRIPE.md).
 * Message-only page: no payment was confirmed, and status is never set here.
 */
export default function FundingCancelPage() {
  return (
    <PrivateRoute>
      <section className="py-section-sm lg:py-gutter-xl">
        <div className="mx-auto max-w-xl px-gutter-md sm:px-gutter-lg">
          <div className="flex flex-col items-center gap-gutter-md rounded-card border border-outline bg-surface p-gutter-xl text-center shadow-sm">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-warning-container text-on-warning-container">
              <MaterialIcon name="cancel" className="text-headline-md" />
            </span>
            <div className="flex max-w-md flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg-mobile text-on-surface">
                Payment Canceled
              </h1>
              <p className="font-body text-body-md text-secondary-text">
                You left Stripe Checkout before completing the contribution. No
                payment was confirmed and no contribution was marked as
                succeeded.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-gutter-sm">
              <Link
                href="/funding"
                className="inline-flex items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary shadow-sm transition-opacity hover:opacity-95"
              >
                <MaterialIcon name="arrow_back" className="text-body-md" />
                Back to Funding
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
