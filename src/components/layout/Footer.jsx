import Link from "next/link";

import Logo from "@/components/Logo";

/** Site footer — markup from the homepage design export (structure kept 1:1). */
export default function Footer() {
  return (
    <footer className="mt-auto border-t border-outline bg-surface">
      <div className="mx-auto max-w-7xl px-gutter-md py-section-sm sm:px-gutter-lg lg:px-gutter-xl">
        <div className="grid grid-cols-1 gap-gutter-xl border-b border-outline pb-gutter-xl md:grid-cols-12">
          <div className="flex flex-col gap-gutter-md md:col-span-5">
            <div className="flex items-center gap-3">
              <Logo size={32} />
              <span className="font-headline text-title-md text-on-surface">
                BloodBridge
              </span>
            </div>
            <p className="max-w-sm font-body text-body-sm text-secondary-text">
              Connecting Lives Through Every Drop. A community-driven blood
              donation platform built for speed, safety, and human compassion.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm md:col-span-3">
            <h3 className="font-label text-label-lg text-on-surface">Platform</h3>
            <Link href="/" className="font-body text-body-sm text-secondary-text hover:text-primary">
              Home
            </Link>
            <Link
              href="/donation-requests"
              className="font-body text-body-sm text-secondary-text hover:text-primary"
            >
              Donation Requests
            </Link>
            <Link href="/register" className="font-body text-body-sm text-secondary-text hover:text-primary">
              Join as Donor
            </Link>
            <Link href="/login" className="font-body text-body-sm text-secondary-text hover:text-primary">
              Donor Login
            </Link>
          </div>

          <div className="flex flex-col gap-gutter-sm md:col-span-4">
            <h3 className="font-label text-label-lg text-on-surface">
              Contact &amp; Community
            </h3>
            <p className="font-body text-body-sm tabular-nums text-secondary-text">
              Helpline: +880 1616-711677
            </p>
            <p className="font-body text-body-sm text-secondary-text">
              Email: mdnaimhasan.official@gmail.com
            </p>
            <div className="flex items-center gap-gutter-sm pt-gutter-xs">
              <Link
                href="/#contact"
                aria-label="BloodBridge on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline text-secondary-text transition-colors hover:border-primary hover:text-primary"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 4l16 16M20 4L4 20" />
                </svg>
              </Link>
              <Link
                href="/#contact"
                aria-label="BloodBridge on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline text-secondary-text transition-colors hover:border-primary hover:text-primary"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </Link>
              <Link
                href="/#contact"
                aria-label="BloodBridge on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline text-secondary-text transition-colors hover:border-primary hover:text-primary"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-gutter-sm pt-gutter-lg text-body-sm text-secondary-text sm:flex-row">
          <p>© 2026 BloodBridge. All rights reserved.</p>
          <p>Connecting Lives Through Every Drop.</p>
        </div>
      </div>
    </footer>
  );
}
