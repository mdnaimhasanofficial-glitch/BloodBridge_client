import Link from "next/link";

/**
 * Placeholder home — replaced by the full homepage in page 1 of the plan.
 * Exists so the route structure builds cleanly from F0 onward.
 */
export default function HomePage() {
  return (
    <section className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-gutter-md py-section-lg text-center sm:px-gutter-lg lg:px-gutter-xl">
      <h1 className="font-headline text-headline-lg text-on-surface">
        Connecting Lives Through Every Drop
      </h1>
      <p className="max-w-xl font-body text-body-lg text-secondary-text">
        BloodBridge connects blood donors with people in urgent need — find
        donors, manage donation requests, and give fund to save lives.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/register" className="btn-primary">
          Join as Donor
        </Link>
        <Link href="/donation-requests" className="btn-outline">
          Donation Requests
        </Link>
      </div>
    </section>
  );
}
