"use client";

import Link from "next/link";
import { useState } from "react";

import { apiFetch } from "@/lib/api";
import { BLOOD_GROUPS, DISTRICTS, upazilasFor } from "@/lib/bangladesh";
import ErrorState from "@/components/ErrorState";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * /search — rebuilt from bloodbridge_search_donors/code.html.
 *
 * Assignment §9: the page starts with NO donor data (G5 "Ready to Search"
 * state); results appear only after submitting the form via the public
 * GET /api/v1/users/search?bloodGroup=&district=&upazila= endpoint.
 *
 * The export's donor cards showed phone/email — the API never exposes
 * contact details (BUSINESS_LOGIC.md), so the cards show only real fields
 * and "Contact Donor" routes to the coordinator contact desk (documented
 * in docs/DESIGN_GAPS.md).
 */

const INITIAL_FILTERS = { bloodGroup: "O-", district: "Dhaka", upazila: "all" };

export default function SearchPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [state, setState] = useState("initial"); // initial | loading | results | empty | error
  const [donors, setDonors] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  const applyFilter = (field, value) => {
    setFilters((current) =>
      field === "district"
        ? { ...current, district: value, upazila: "all" }
        : { ...current, [field]: value }
    );
    // Filters changed after a previous search: clear stale results so the
    // screen never pairs old donors with new filter values.
    setDonors([]);
    setErrorMessage("");
    setState("initial");
  };

  const update = (field) => (event) =>
    applyFilter(field, event.target.value);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (state === "loading") return;
    setState("loading");
    setErrorMessage("");

    const params = new URLSearchParams({
      bloodGroup: filters.bloodGroup,
      district: filters.district,
    });
    if (filters.upazila !== "all") params.set("upazila", filters.upazila);

    try {
      const { data } = await apiFetch(`/api/v1/users/search?${params}`, {
        auth: false,
      });
      const items = data?.items || [];
      setDonors(items);
      setState(items.length ? "results" : "empty");
    } catch (error) {
      setErrorMessage(error.message);
      setState("error");
    }
  };

  const clearResults = () => {
    setDonors([]);
    setState("initial");
  };

  const selectClass =
    "w-full rounded-lg border border-outline-strong bg-surface px-gutter-md py-3 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60";

  const statusMessage =
    state === "loading"
      ? "Searching verified donors"
      : state === "results"
        ? `${donors.length} verified donor${donors.length === 1 ? "" : "s"} found`
        : state === "empty"
          ? "No donors matched your search"
          : state === "error"
            ? errorMessage
            : "";

  return (
    <section
      aria-busy={state === "loading"}
      className="py-section-sm lg:py-gutter-xl"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
        {/* ---------------- Search form ---------------- */}
        <div className="flex flex-col gap-gutter-lg rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:p-gutter-xl">
          <div className="max-w-2xl">
            <span className="mb-gutter-sm inline-flex items-center gap-1.5 rounded-full bg-tertiary-container px-3 py-1 font-label text-label-md text-on-tertiary-container">
              <MaterialIcon name="person_search" className="text-body-sm" />
              <span>Donor Discovery</span>
            </span>
            <h1 className="mb-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
              Find the Right Donor. Bring Hope Closer.
            </h1>
            <p className="font-body text-body-md text-secondary-text">
              Select a blood group, district, and upazila to search verified
              eligible donors in our network.
            </p>
          </div>

          <form
            id="donor-search-form"
            onSubmit={handleSubmit}
            className="grid grid-cols-1 items-end gap-gutter-md sm:grid-cols-2 lg:grid-cols-4"
          >
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Blood Group <span className="text-danger">*</span>
              </span>
              <select
                required
                value={filters.bloodGroup}
                onChange={update("bloodGroup")}
                disabled={state === "loading"}
                className={selectClass}
              >
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                District <span className="text-danger">*</span>
              </span>
              <select
                required
                value={filters.district}
                onChange={update("district")}
                disabled={state === "loading"}
                className={selectClass}
              >
                {DISTRICTS.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Upazila
              </span>
              <select
                value={filters.upazila}
                onChange={update("upazila")}
                disabled={state === "loading"}
                className={selectClass}
              >
                <option value="all">All Upazilas</option>
                {upazilasFor(filters.district).map((upazila) => (
                  <option key={upazila} value={upazila}>
                    {upazila}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              disabled={state === "loading"}
              className="inline-flex w-full items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary shadow-sm transition-opacity duration-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50"
            >
              <MaterialIcon name="search" className="text-title-md" />
              <span>{state === "loading" ? "Searching…" : "Search Donors"}</span>
            </button>
          </form>
        </div>

        <p role="status" aria-live="polite" className="sr-only">
          {statusMessage}
        </p>

        {/* ---------------- G5: initial state (before any search) ---------------- */}
        {state === "initial" && (
          <div className="flex flex-col items-center gap-gutter-md rounded-card border border-outline bg-surface p-section-sm text-center">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary-container text-primary">
              <MaterialIcon name="bloodtype" className="text-headline-md" />
            </span>
            <div className="flex max-w-md flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-lg text-on-surface">
                Ready to Search Verified Donors
              </h2>
              <p className="font-body text-body-md text-secondary-text">
                Choose a blood group and location above, then select Search
                Donors to view matching eligible donors.
              </p>
            </div>
          </div>
        )}

        {/* ---------------- Loading (export skeleton cards) ---------------- */}
        {state === "loading" && (
          <div
            aria-label="Searching donors"
            className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex animate-pulse flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg"
              >
                <div className="flex items-center gap-gutter-md">
                  <div className="h-14 w-14 rounded-full bg-surface-container" />
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="h-4 w-3/4 rounded bg-surface-container" />
                    <div className="h-3 w-1/2 rounded bg-surface-container" />
                  </div>
                </div>
                <div className="h-10 rounded-lg bg-surface-container" />
              </div>
            ))}
          </div>
        )}

        {/* ---------------- Error (G9 — no exported frame) ---------------- */}
        {state === "error" && (
          <ErrorState
            message={errorMessage}
            title="Search couldn't be completed"
            onRetry={() => {
              // re-run the last search
              const form = document.getElementById("donor-search-form");
              if (form) form.requestSubmit();
            }}
          />
        )}

        {/* ---------------- Results ---------------- */}
        {state === "results" && (
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-on-surface">
                {donors.length} Verified Donor{donors.length === 1 ? "" : "s"}{" "}
                Found
              </h2>
              <button
                type="button"
                onClick={clearResults}
                className="font-label text-label-md text-secondary-text underline hover:text-primary"
              >
                Clear results
              </button>
            </div>

            <p className="flex items-start gap-gutter-sm rounded-lg bg-surface-container px-gutter-md py-3 font-body text-body-sm text-secondary-text">
              <MaterialIcon
                name="privacy_tip"
                className="text-body-md text-tertiary"
              />
              <span>
                Donor contact details are never published. Use the
                coordination desk to arrange a donation privately.
              </span>
            </p>

            <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
              {donors.map((donor) => (
                <article
                  key={donor.id}
                  className="flex h-full flex-col justify-between gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm"
                >
                  <header className="flex items-start justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      {donor.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={donor.image}
                          alt={`Portrait of ${donor.name}`}
                          loading="lazy"
                          decoding="async"
                          className="h-14 w-14 shrink-0 rounded-full border border-outline object-cover"
                        />
                      ) : (
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-outline bg-primary-container font-headline text-title-md text-on-primary-container">
                          {donor.name?.charAt(0)?.toUpperCase() || "?"}
                        </span>
                      )}
                      <div>
                        <h3 className="font-headline text-title-md text-on-surface">
                          {donor.name}
                        </h3>
                        <p className="font-body text-body-sm text-secondary-text">
                          {donor.district}, {donor.upazila}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center justify-center rounded-md border border-primary/20 bg-primary-container px-3 py-1 font-headline text-title-md tabular-nums text-on-primary-container">
                      {donor.bloodGroup}
                    </span>
                  </header>

                  <div className="flex flex-col gap-1.5 border-t border-outline pt-gutter-sm text-body-sm text-secondary-text">
                    <p className="flex items-center gap-1.5 text-on-surface">
                      <MaterialIcon
                        name="verified"
                        className="text-body-md text-tertiary"
                      />
                      <span>Active verified network donor</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MaterialIcon
                        name="location_on"
                        className="text-body-md text-tertiary"
                      />
                      <span>
                        {donor.district}, {donor.upazila}
                      </span>
                    </p>
                  </div>

                  <footer>
                    <Link
                      href="/#contact"
                      className="inline-flex w-full items-center justify-center rounded-lg border border-outline-strong bg-surface-container px-gutter-md py-2.5 font-label text-label-lg text-on-surface transition-colors duration-state-change hover:border-primary hover:bg-primary hover:text-on-primary"
                    >
                      <span>Contact Donor</span>
                    </Link>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ---------------- No results ---------------- */}
        {state === "empty" && (
          <div className="flex flex-col items-center gap-gutter-md rounded-card border border-outline bg-surface p-section-sm text-center">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-surface-container text-secondary-text">
              <MaterialIcon name="search_off" className="text-headline-md" />
            </span>
            <div className="flex max-w-md flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-lg text-on-surface">
                No Donors Matched Your Search
              </h2>
              <p className="font-body text-body-md text-secondary-text">
                Try expanding to All Upazilas or publish a public donation
                request so nearby donors can respond.
              </p>
            </div>
            <Link
              href="/donation-requests"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary"
            >
              View Pending Requests
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
