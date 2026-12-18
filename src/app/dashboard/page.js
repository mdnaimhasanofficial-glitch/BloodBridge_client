import Link from "next/link";

/**
 * /dashboard — the role-based dashboard home (page 7 of the plan replaces
 * this with the donor/admin/volunteer analytics exports). Until then it is a
 * minimal, honest placeholder — no mock data.
 */
export default function DashboardHomePage() {
  return (
    <section className="flex flex-col gap-gutter-lg">
      <div className="rounded-card border border-outline bg-surface p-gutter-xl">
        <h2 className="font-headline text-title-lg text-on-surface">
          Welcome to your dashboard
        </h2>
        <p className="mt-2 font-body text-body-sm text-secondary-text">
          Your role-based dashboard home is being built. Use the sidebar to
          open your requests, profile, or management pages.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/dashboard/create-donation-request" className="btn-primary">
            Create a Request
          </Link>
          <Link href="/dashboard/profile" className="btn-outline">
            Open Profile
          </Link>
        </div>
      </div>
    </section>
  );
}
