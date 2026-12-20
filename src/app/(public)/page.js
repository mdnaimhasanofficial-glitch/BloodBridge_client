import Image from "next/image";
import Link from "next/link";

import ChatbotWidget from "@/components/home/ChatbotWidget";
import ContactSection from "@/components/home/ContactSection";
import LatestRequests from "@/components/home/LatestRequests";
import MaterialIcon from "@/components/MaterialIcon";
import heroImage from "../../../public/hero-donor.webp";
import editorialImage from "../../../public/editorial-community.webp";

/**
 * Homepage — rebuilt section-by-section from the Stitch export
 * (bloodbridge_homepage/code.html). Interactive parts (latest requests,
 * contact form, chatbot) are client components wired to real APIs.
 *
 * NOTE: hero/availability/impact statistics are design content from the
 * export — there is no backend endpoint for them (see docs/DESIGN_GAPS.md).
 */

export const metadata = {
  title: { absolute: "BloodBridge — Connecting Lives Through Every Drop" },
  description:
    "BloodBridge connects blood donors with people in urgent need. Search verified donors, view pending blood donation requests, and support life-saving coordination.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "BloodBridge — Connecting Lives Through Every Drop",
    description:
      "Search verified blood donors, view pending requests, and coordinate life-saving donations with BloodBridge.",
    url: "/",
    siteName: "BloodBridge",
    type: "website",
  },
};

/** Live availability cards (export content, links to the requests page). */
const AVAILABILITY = [
  { group: "A+", count: 384, dot: "bg-success", label: "Active donors" },
  { group: "A-", count: 92, dot: "bg-warning", label: "Active donors" },
  { group: "B+", count: 418, dot: "bg-success", label: "Active donors" },
  { group: "B-", count: 76, dot: "bg-warning", label: "Active donors" },
  { group: "AB+", count: 164, dot: "bg-success", label: "Active donors" },
  { group: "AB-", count: 39, dot: "bg-danger", label: "Urgent need" },
  { group: "O+", count: 512, dot: "bg-success", label: "Active donors" },
  { group: "O-", count: 48, dot: "bg-danger", label: "Universal donor" },
];

export default function HomePage() {
  return (
    <>
      {/* ============================= Hero ============================= */}
      <section className="border-b border-outline py-section-sm lg:py-section-lg">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-md sm:px-gutter-lg lg:grid-cols-12 lg:px-gutter-xl">
          <div className="flex flex-col gap-gutter-lg lg:col-span-6">
            {/* Trust Indicator */}
            <div>
              <span
                role="status"
                className="inline-flex items-center gap-2 rounded-full bg-tertiary-container px-3.5 py-1.5 font-label text-label-md text-on-tertiary-container"
              >
                <MaterialIcon name="verified_user" className="text-body-sm text-tertiary" />
                <span>Verified Donor Network · 24/7 Hospital Coordination</span>
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile text-balance text-on-surface lg:text-display-lg">
              One Donation. A Thousand New Possibilities.
            </h1>

            <p className="max-w-prose font-body text-body-lg text-secondary-text">
              Every drop carries hope. Find blood donors, request help, and
              become someone&apos;s reason to live.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-lg py-3.5 font-label text-label-lg text-on-primary shadow-sm transition-opacity duration-state-change ease-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Become a Donor</span>
                <MaterialIcon name="arrow_forward" className="text-title-md" />
              </Link>

              <Link
                href="/search"
                className="inline-flex items-center justify-center gap-gutter-sm rounded-lg border border-outline-strong bg-surface px-gutter-lg py-3.5 font-label text-label-lg text-on-surface transition-colors duration-state-change ease-state-change hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Search Donors</span>
              </Link>
            </div>

            {/* Community Statistics */}
            <div className="grid grid-cols-3 gap-gutter-md border-t border-outline pt-gutter-lg">
              <div>
                <p className="font-stat text-title-lg tabular-nums text-on-surface">14,820</p>
                <p className="font-body text-body-sm text-secondary-text">Verified Donors</p>
              </div>
              <div>
                <p className="font-stat text-title-lg tabular-nums text-on-surface">3,490</p>
                <p className="font-body text-body-sm text-secondary-text">Lives Supported</p>
              </div>
              <div>
                <p className="font-stat text-title-lg tabular-nums text-tertiary">18 min</p>
                <p className="font-body text-body-sm text-secondary-text">Avg. Match Time</p>
              </div>
            </div>
          </div>

          {/* Hero visual with burgundy overlay */}
          <div className="lg:col-span-6">
            <div className="relative h-95 overflow-hidden rounded-card border border-outline bg-primary shadow-sm sm:h-115">
              <Image
                src={heroImage}
                alt="A nurse preparing a smiling blood donor for donation in a bright clinic"
                fill
                priority
                placeholder="blur"
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-linear-to-t from-primary via-primary/50 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-gutter-md bg-primary/90 p-gutter-lg text-on-primary sm:flex-row sm:items-end sm:p-gutter-xl">
                <div>
                  <p className="font-label text-label-md text-on-primary">Live Network Pulse</p>
                  <p className="font-headline text-title-lg text-on-primary">
                    42 urgent matches fulfilled today
                  </p>
                </div>
                <Link
                  href="/donation-requests"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-surface px-3.5 py-2 font-label text-label-lg text-primary transition-colors duration-state-change hover:bg-primary-container"
                >
                  <span>View Requests</span>
                  <MaterialIcon name="arrow_outward" className="text-body-md" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= Blood Group Availability ================= */}
      <section
        id="blood-availability"
        className="border-b border-outline bg-surface py-section-sm lg:py-section-lg"
      >
        <div className="mx-auto max-w-7xl px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
          <div className="mb-gutter-xl flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
            <div>
              <h2 className="mb-gutter-sm font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
                Live Blood Group Availability
              </h2>
              <p className="max-w-prose font-body text-body-md text-secondary-text">
                Real-time donor readiness across 64 districts. Select a blood
                group to view matching requests or register as a donor.
              </p>
            </div>
            <Link
              href="/donation-requests"
              className="inline-flex shrink-0 items-center gap-1 font-label text-label-lg text-primary hover:underline"
            >
              <span>Browse pending requests</span>
              <MaterialIcon name="chevron_right" className="text-body-md" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md sm:grid-cols-4 lg:grid-cols-8">
            {AVAILABILITY.map((entry) => (
              <Link
                key={entry.group}
                href={`/donation-requests?group=${encodeURIComponent(entry.group)}`}
                className="flex flex-col gap-gutter-sm rounded-card border border-outline bg-surface-ivory p-gutter-md transition-colors duration-state-change ease-state-change hover:border-primary"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center justify-center rounded-md bg-primary px-2.5 py-1 font-headline text-title-md tabular-nums text-on-primary">
                    {entry.group}
                  </span>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${entry.dot}`}
                    aria-label={`${entry.group} availability`}
                  />
                </div>
                <div>
                  <p className="font-stat text-title-lg tabular-nums text-on-surface">
                    {entry.count}
                  </p>
                  <p className="font-body text-body-sm text-secondary-text">{entry.label}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ======================= Featured Section ======================= */}
      <section className="border-b border-outline py-section-sm lg:py-section-lg">
        <div className="mx-auto max-w-7xl px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
          <div className="mb-gutter-xl max-w-2xl">
            <h2 className="mb-gutter-sm font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
              Small Acts. Life-Changing Impact.
            </h2>
            <p className="font-body text-body-md text-secondary-text">
              Whether you are stepping forward to donate or coordinating urgent
              care for a loved one, every action moves quickly and safely.
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
            {/* Feature 1 */}
            <article className="flex h-full flex-col justify-between gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm">
              <div className="flex flex-col gap-gutter-md">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary-container text-primary">
                  <MaterialIcon name="person_search" />
                </span>
                <h3 className="font-headline text-title-lg text-on-surface">
                  Find Blood Donors
                </h3>
                <p className="font-body text-body-md text-secondary-text">
                  Locate verified, eligible donors filtered by blood group,
                  district, and upazila within seconds.
                </p>
              </div>
              <Link
                href="#blood-availability"
                className="inline-flex items-center gap-1 pt-gutter-sm font-label text-label-lg text-primary hover:underline"
              >
                <span>Explore donor availability</span>
                <MaterialIcon name="arrow_forward" className="text-body-md" />
              </Link>
            </article>

            {/* Feature 2 */}
            <article className="flex h-full flex-col justify-between gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm">
              <div className="flex flex-col gap-gutter-md">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-secondary-container text-on-secondary-container">
                  <MaterialIcon name="bloodtype" />
                </span>
                <h3 className="font-headline text-title-lg text-on-surface">Request Blood</h3>
                <p className="font-body text-body-md text-secondary-text">
                  Publish a structured hospital request with recipient details,
                  blood type, and required time for immediate visibility.
                </p>
              </div>
              <Link
                href="/donation-requests"
                className="inline-flex items-center gap-1 pt-gutter-sm font-label text-label-lg text-primary hover:underline"
              >
                <span>View active requests</span>
                <MaterialIcon name="arrow_forward" className="text-body-md" />
              </Link>
            </article>

            {/* Feature 3 */}
            <article className="flex h-full flex-col justify-between gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm">
              <div className="flex flex-col gap-gutter-md">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-tertiary-container text-tertiary">
                  <MaterialIcon name="volunteer_activism" />
                </span>
                <h3 className="font-headline text-title-lg text-on-surface">
                  Make a Difference
                </h3>
                <p className="font-body text-body-md text-secondary-text">
                  Maintain your donor profile, track safe 90-day donation
                  intervals, and respond directly when your community calls.
                </p>
              </div>
              <Link
                href="/register"
                className="inline-flex items-center gap-1 pt-gutter-sm font-label text-label-lg text-tertiary hover:underline"
              >
                <span>Create donor profile</span>
                <MaterialIcon name="arrow_forward" className="text-body-md" />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* ======================== How It Works ======================== */}
      <section className="border-b border-outline bg-surface py-section-sm lg:py-section-lg">
        <div className="mx-auto max-w-7xl px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
          <div className="mb-gutter-xl max-w-2xl">
            <h2 className="mb-gutter-sm font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
              How BloodBridge Works
            </h2>
            <p className="font-body text-body-md text-secondary-text">
              Three straightforward steps from urgent request to safe hospital
              donation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
            <div className="flex flex-col gap-gutter-md rounded-card border border-outline bg-surface-ivory p-gutter-lg">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary font-headline text-label-lg tabular-nums text-on-primary">
                  1
                </span>
                <h3 className="font-headline text-title-md text-on-surface">
                  Find or request blood
                </h3>
              </div>
              <p className="font-body text-body-md text-secondary-text">
                Search verified donors in your district or post a pending blood
                request with hospital location and transfusion time.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-md rounded-card border border-outline bg-surface-ivory p-gutter-lg">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-tertiary font-headline text-label-lg tabular-nums text-on-tertiary">
                  2
                </span>
                <h3 className="font-headline text-title-md text-on-surface">
                  Connect with a donor
                </h3>
              </div>
              <p className="font-body text-body-md text-secondary-text">
                Eligible donors nearby review the request details and confirm
                their availability with the hospital coordinator.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-md rounded-card border border-outline bg-surface-ivory p-gutter-lg">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary font-headline text-label-lg tabular-nums text-on-primary">
                  3
                </span>
                <h3 className="font-headline text-title-md text-on-surface">
                  Help save a life
                </h3>
              </div>
              <p className="font-body text-body-md text-secondary-text">
                Complete the donation safely at the clinic, update the request
                status, and inspire others in your neighborhood.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== Editorial Impact ==================== */}
      <section className="border-b border-outline py-section-sm lg:py-section-lg">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-md sm:px-gutter-lg lg:grid-cols-12 lg:px-gutter-xl">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-card border border-outline bg-surface shadow-sm">
              <Image
                src={editorialImage}
                alt="A nurse drawing blood from a donor at a community blood drive"
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="h-[360px] w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col gap-gutter-lg lg:col-span-7">
            <h2 className="font-headline text-headline-lg-mobile text-balance text-on-surface lg:text-headline-lg">
              Built for Real-Time Clinical Trust and Community Speed.
            </h2>
            <p className="max-w-prose font-body text-body-lg text-secondary-text">
              Every minute matters during emergency transfusions. BloodBridge
              replaces scattered social media posts with verified donor
              readiness, clear eligibility tracking, and direct hospital
              coordination.
            </p>

            <div className="grid grid-cols-1 gap-gutter-md pt-gutter-sm sm:grid-cols-3">
              <div className="rounded-card border border-outline bg-surface p-gutter-lg">
                <p className="font-stat text-stat-lg-mobile tabular-nums text-primary lg:text-stat-lg">
                  98.4%
                </p>
                <p className="mt-1 font-body text-body-sm text-secondary-text">
                  Request response rate within 1 hour
                </p>
              </div>
              <div className="rounded-card border border-outline bg-surface p-gutter-lg">
                <p className="font-stat text-stat-lg-mobile tabular-nums text-tertiary lg:text-stat-lg">
                  120+
                </p>
                <p className="mt-1 text-balance font-body text-body-sm text-secondary-text">
                  Partner hospitals &amp; blood banks
                </p>
              </div>
              <div className="rounded-card border border-outline bg-surface p-gutter-lg">
                <p className="font-stat text-stat-lg-mobile tabular-nums text-on-surface lg:text-stat-lg">
                  64
                </p>
                <p className="mt-1 font-body text-body-sm text-secondary-text">
                  Districts connected nationwide
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============== Latest Pending Requests (real API) ============== */}
      <LatestRequests />

      {/* ====================== Contact (real API) ====================== */}
      <ContactSection />

      {/* ================= Chatbot widget (homepage only) ================= */}
      <ChatbotWidget />
    </>
  );
}
