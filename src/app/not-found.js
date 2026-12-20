import Link from "next/link";

import PublicLayout from "@/components/layout/PublicLayout";
import MaterialIcon from "@/components/MaterialIcon";

/** Design-token 404 page wrapped in the public header/footer chrome. */
export default function NotFound() {
  return (
    <PublicLayout>
      <section className="py-section-sm lg:py-section-lg">
        <div className="mx-auto flex max-w-lg flex-col items-center gap-gutter-lg rounded-card border border-outline bg-surface p-gutter-xl text-center shadow-sm">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary-container text-primary">
            <MaterialIcon name="search_off" className="text-headline-md" />
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-label text-label-lg text-primary">404</p>
            <h1 className="font-headline text-headline-md text-on-surface">
              Page Not Found
            </h1>
            <p className="font-body text-body-md text-secondary-text">
              The page you are looking for does not exist or may have moved.
              Return home to find donors and pending blood requests.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary transition-opacity duration-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Back to Home
            </Link>
            <Link
              href="/donation-requests"
              className="inline-flex items-center justify-center rounded-lg border border-outline-strong bg-surface px-gutter-lg py-2.5 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              View Pending Requests
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
