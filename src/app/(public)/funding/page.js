"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import { formatIsoDate, formatIsoDateTime } from "@/lib/datetime";
import PrivateRoute from "@/components/guards/PrivateRoute";
import LoadingState from "@/components/LoadingState";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import Pagination from "@/components/Pagination";
import StatusBadge from "@/components/StatusBadge";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * /funding — rebuilt from bloodbridge_funding/code.html.
 *
 * Private page (ROLE_PERMISSION_MATRIX: any active signed-in user).
 *   - GET  /api/v1/funding?page=&limit=  → real paginated contributions table
 *   - POST /api/v1/funding/create-session { amount } → Stripe Checkout URL;
 *     the browser is redirected to Stripe. Payment status is never set here —
 *     only the signature-verified backend webhook marks a fund succeeded.
 *
 * The export's 3 summary cards are rendered with "—" placeholders instead of
 * its sample figures: the approved API has no funding statistics endpoint and
 * no "emergency drives" field, so no totals are fabricated (see
 * docs/DESIGN_GAPS.md). Status is shown per row and in the details modal.
 */

const PRESETS = [25, 50, 100, 250];
const LIMIT = 10;

const formatMoney = (amount, currency = "usd") => {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "—";
  if (String(currency || "usd").toLowerCase() === "usd") {
    return `$${value.toFixed(2)}`;
  }
  return `${value.toFixed(2)} ${String(currency).toUpperCase()}`;
};

export default function FundingPage() {
  return (
    <PrivateRoute>
      <FundingContent />
    </PrivateRoute>
  );
}

function FundingContent() {
  const router = useRouter();

  const [page, setPage] = useState(1);
  const [funds, setFunds] = useState([]);
  const [meta, setMeta] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [errorMessage, setErrorMessage] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState("50");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [selected, setSelected] = useState(null);

  const load = useCallback(
    async (targetPage) => {
      setState("loading");
      setErrorMessage("");
      try {
        const { data } = await apiFetch(
          `/api/v1/funding?page=${targetPage}&limit=${LIMIT}`
        );
        setFunds(data?.items || []);
        setMeta(data?.meta || null);
        setState("ready");
      } catch (error) {
        if (error?.status === 401) {
          router.push("/login?next=%2Ffunding");
          return;
        }
        setErrorMessage(error?.message || "Could not load funding records.");
        setState("error");
      }
    },
    [router]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load() owns the request state machine (same pattern as donation-requests page)
    load(page);
  }, [load, page]);

  useEffect(() => {
    if (!modalOpen && !selected) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      if (modalOpen && !submitting) setModalOpen(false);
      if (selected) setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, selected, submitting]);

  const openModal = () => {
    setAmount("50");
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const numericAmount = Number(amount);
    if (amount === "" || !Number.isFinite(numericAmount)) {
      setFormError("Enter a valid contribution amount.");
      return;
    }
    if (numericAmount < 0.5) {
      setFormError("Minimum contribution is $0.50.");
      return;
    }
    if (numericAmount > 100000) {
      setFormError("Maximum contribution is $100,000.");
      return;
    }

    setFormError("");
    setSubmitting(true);

    try {
      const { data } = await apiFetch("/api/v1/funding/create-session", {
        method: "POST",
        body: { amount: numericAmount },
      });
      if (!data?.url) {
        setFormError("Payment link unavailable. Please try again.");
        setSubmitting(false);
        return;
      }
      // Redirect to Stripe Checkout; status is decided by the backend webhook.
      window.location.assign(data.url);
    } catch (error) {
      if (error?.status === 401) {
        setSubmitting(false);
        router.push("/login?next=%2Ffunding");
        return;
      }
      setFormError(error?.message || "Could not start payment. Please try again.");
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-outline-strong bg-surface px-gutter-md py-3 font-body text-body-md text-on-surface placeholder:text-secondary-text focus:border-primary focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <main className="flex-1 py-section-sm lg:py-gutter-xl">
      <div className="mx-auto flex max-w-6xl flex-col gap-gutter-xl px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
        {/* ---------------- Page header & Give Fund CTA ---------------- */}
        <div className="flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
          <div>
            <span className="mb-gutter-sm inline-flex items-center gap-1.5 rounded-full bg-tertiary-container px-3 py-1 font-label text-label-md text-on-tertiary-container">
              <MaterialIcon name="favorite" className="text-body-sm" />
              <span>Community Fund</span>
            </span>
            <h1 className="mb-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
              Support the Mission. Help Save More Lives.
            </h1>
            <p className="max-w-prose font-body text-body-md text-secondary-text">
              Contributions fund emergency blood transport, donor screening
              kits, and 24/7 rural hospital coordination.
            </p>
          </div>

          <button
            type="button"
            onClick={openModal}
            className="inline-flex shrink-0 items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-xl py-3.5 font-label text-label-lg text-on-primary shadow-sm transition-opacity duration-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <MaterialIcon name="volunteer_activism" className="text-title-md" />
            <span>Give Fund</span>
          </button>
        </div>

        {/* ---------------- Summary cards (honest placeholders) ---------------- */}
        <section
          aria-label="Funding summary"
          className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3"
        >
          <div className="flex flex-col gap-gutter-xs rounded-card border border-outline bg-surface p-gutter-lg shadow-sm">
            <span className="font-label text-label-md text-secondary-text">
              Total Funding Raised
            </span>
            <p className="font-stat text-stat-lg-mobile tabular-nums text-primary lg:text-stat-lg">
              —
            </p>
            <span className="font-body text-body-sm text-secondary-text">
              Confirmed total is available on the admin and volunteer dashboard.
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs rounded-card border border-outline bg-surface p-gutter-lg shadow-sm">
            <span className="font-label text-label-md text-secondary-text">
              Total Contributors
            </span>
            <p className="font-stat text-stat-lg-mobile tabular-nums text-on-surface lg:text-stat-lg">
              —
            </p>
            <span className="font-body text-body-sm text-secondary-text">
              Not provided by the approved funding API.
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs rounded-card border border-outline bg-surface p-gutter-lg shadow-sm">
            <span className="font-label text-label-md text-secondary-text">
              Emergency Drives Funded
            </span>
            <p className="font-stat text-stat-lg-mobile tabular-nums text-tertiary lg:text-stat-lg">
              —
            </p>
            <span className="font-body text-body-sm text-secondary-text">
              Not tracked in the current data model.
            </span>
          </div>
        </section>

        {/* ---------------- Recent Contributions table ---------------- */}
        <section className="overflow-hidden rounded-card border border-outline bg-surface shadow-sm">
          <div className="flex items-center justify-between gap-gutter-md border-b border-outline px-gutter-lg py-gutter-md">
            <h2 className="font-headline text-title-lg text-on-surface">
              Recent Contributions
            </h2>
            <span className="hidden font-body text-body-sm text-secondary-text sm:block">
              Newest first · payment status confirmed server-side
            </span>
          </div>

          {state === "loading" && (
            <LoadingState variant="inline" label="Loading contributions…" />
          )}

          {state === "error" && (
            <ErrorState
              title="Contributions unavailable"
              message={errorMessage}
              onRetry={() => load(page)}
            />
          )}

          {state === "ready" && funds.length === 0 && (
            <EmptyState
              icon="volunteer_activism"
              title="No Contributions Yet"
              hint="Be the first to support emergency blood transport and donor screening."
              action={
                <button type="button" onClick={openModal} className="btn-primary">
                  <MaterialIcon name="volunteer_activism" className="text-lg" />
                  Give Fund
                </button>
              }
            />
          )}

          {state === "ready" && funds.length > 0 && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-outline bg-surface-ivory">
                      <th
                        scope="col"
                        className="px-gutter-lg py-3.5 font-label text-label-md text-secondary-text"
                      >
                        Contributor name
                      </th>
                      <th
                        scope="col"
                        className="px-gutter-lg py-3.5 font-label text-label-md text-secondary-text"
                      >
                        Fund amount
                      </th>
                      <th
                        scope="col"
                        className="px-gutter-lg py-3.5 font-label text-label-md text-secondary-text"
                      >
                        Funding date
                      </th>
                      <th
                        scope="col"
                        className="px-gutter-lg py-3.5 font-label text-label-md text-secondary-text"
                      >
                        Status
                      </th>
                      <th
                        scope="col"
                        className="px-gutter-lg py-3.5 text-right font-label text-label-md text-secondary-text"
                      >
                        Details
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline">
                    {funds.map((fund) => (
                      <tr
                        key={fund.id}
                        className="transition-colors hover:bg-surface-ivory/60"
                      >
                        <td className="px-gutter-lg py-4 font-body text-body-md font-medium text-on-surface">
                          {fund.name}
                        </td>
                        <td className="px-gutter-lg py-4 font-headline text-title-md tabular-nums text-tertiary">
                          {formatMoney(fund.amount, fund.currency)}
                        </td>
                        <td className="px-gutter-lg py-4 font-body text-body-sm tabular-nums text-secondary-text">
                          {formatIsoDate(fund.createdAt)}
                        </td>
                        <td className="px-gutter-lg py-4">
                          <StatusBadge status={fund.status} />
                        </td>
                        <td className="px-gutter-lg py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelected(fund)}
                            aria-label={`View details for ${fund.name}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-outline px-3 py-1.5 font-label text-label-md text-secondary-text transition-colors hover:border-primary hover:text-primary"
                          >
                            <MaterialIcon name="receipt_long" className="text-body-md" />
                            <span className="hidden sm:inline">Details</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {meta && meta.total > 0 && (
                <Pagination
                  page={meta.page}
                  totalPages={meta.totalPages}
                  total={meta.total}
                  limit={meta.limit}
                  label="contributions"
                  onPageChange={setPage}
                />
              )}
            </>
          )}
        </section>

        <p className="flex items-start gap-gutter-sm rounded-lg bg-surface-container px-gutter-md py-3 font-body text-body-sm text-secondary-text">
          <MaterialIcon name="lock" className="text-body-md text-tertiary" />
          <span>
            Payments are processed securely by Stripe Checkout. BloodBridge
            never stores card details, and contributions are marked succeeded
            only after Stripe confirms payment to our server.
          </span>
        </p>
      </div>

      {/* ---------------- Give Fund modal ---------------- */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fund-modal-title"
          onClick={closeModal}
        >
          <div
            className="flex w-full max-w-md flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-lg sm:p-gutter-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div>
                <h2
                  id="fund-modal-title"
                  className="font-headline text-title-lg text-on-surface"
                >
                  Contribute to BloodBridge
                </h2>
                <p className="mt-1 font-body text-body-sm text-secondary-text">
                  Every contribution directly supports urgent blood transport
                  and screening.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close payment modal"
                onClick={closeModal}
                disabled={submitting}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-outline text-secondary-text hover:bg-surface-container hover:text-on-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                <MaterialIcon name="close" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md pt-gutter-xs">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-secondary-text">
                  Quick Select
                </span>
                <div className="grid grid-cols-4 gap-gutter-sm">
                  {PRESETS.map((preset) => {
                    const active = Number(amount) === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmount(String(preset))}
                        disabled={submitting}
                        aria-pressed={active}
                        className={`rounded-lg border py-2 font-headline text-label-lg tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                          active
                            ? "border-primary bg-primary-container/40 text-primary"
                            : "border-outline-strong bg-surface-ivory text-on-surface hover:border-primary hover:text-primary"
                        }`}
                      >
                        ${preset}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">
                  Contribution Amount (USD) <span className="text-danger">*</span>
                </span>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 font-headline text-title-md text-secondary-text">
                    $
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0.5"
                    step="0.01"
                    max="100000"
                    required
                    value={amount}
                    onChange={(event) => {
                      setAmount(event.target.value);
                      if (formError) setFormError("");
                    }}
                    disabled={submitting}
                    autoFocus
                    aria-invalid={formError ? "true" : undefined}
                    aria-describedby={formError ? "fund-form-error" : undefined}
                    className="w-full rounded-lg border border-outline-strong bg-surface py-3 pl-8 pr-gutter-md font-headline text-title-md tabular-nums text-on-surface focus:border-primary focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
                <span className="font-body text-body-sm text-secondary-text">
                  Minimum contribution: $0.50 (charged in USD via Stripe Checkout).
                </span>
              </label>

              {formError && (
                <p
                  id="fund-form-error"
                  role="alert"
                  className="rounded-lg bg-danger-container px-3 py-2 font-body text-body-sm text-on-danger-container"
                >
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-gutter-sm border-t border-outline pt-gutter-sm">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="rounded-lg border border-outline-strong px-gutter-md py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <MaterialIcon name="lock" className="text-body-md" />
                  <span>{submitting ? "Redirecting…" : "Complete Payment"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------- Transaction details modal ---------------- */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fund-details-title"
          onClick={() => setSelected(null)}
        >
          <div
            className="flex w-full max-w-md flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-lg sm:p-gutter-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div>
                <h2
                  id="fund-details-title"
                  className="font-headline text-title-lg text-on-surface"
                >
                  Contribution Details
                </h2>
                <p className="mt-1 font-body text-body-sm text-secondary-text">
                  Payment status is confirmed by Stripe on the server.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close contribution details"
                onClick={() => setSelected(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-outline text-secondary-text hover:bg-surface-container hover:text-on-surface"
              >
                <MaterialIcon name="close" />
              </button>
            </div>

            <dl className="flex flex-col divide-y divide-outline border-y border-outline">
              <div className="flex items-center justify-between gap-gutter-md py-3">
                <dt className="font-label text-label-md text-secondary-text">Contributor</dt>
                <dd className="text-right font-body text-body-md font-medium text-on-surface">
                  {selected.name}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-gutter-md py-3">
                <dt className="font-label text-label-md text-secondary-text">Amount</dt>
                <dd className="text-right font-headline text-title-md tabular-nums text-tertiary">
                  {formatMoney(selected.amount, selected.currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-gutter-md py-3">
                <dt className="font-label text-label-md text-secondary-text">Status</dt>
                <dd className="text-right">
                  <StatusBadge status={selected.status} />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-gutter-md py-3">
                <dt className="font-label text-label-md text-secondary-text">Initiated</dt>
                <dd className="text-right font-body text-body-sm tabular-nums text-on-surface">
                  {formatIsoDateTime(selected.createdAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-gutter-md py-3">
                <dt className="font-label text-label-md text-secondary-text">Confirmed</dt>
                <dd className="text-right font-body text-body-sm tabular-nums text-on-surface">
                  {selected.paidAt ? formatIsoDateTime(selected.paidAt) : "Not confirmed yet"}
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-3">
                <dt className="font-label text-label-md text-secondary-text">Transaction reference</dt>
                <dd className="break-all font-body text-body-sm text-on-surface">
                  {selected.id}
                </dd>
              </div>
            </dl>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-outline-strong px-gutter-md py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}
