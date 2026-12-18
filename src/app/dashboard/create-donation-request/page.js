"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { BLOOD_GROUPS, DISTRICTS, upazilasFor } from "@/lib/bangladesh";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * Create Donation Request (assignment 9) — rebuilt from
 * bloodbridge_create_donation_request/code.html:
 *  - Section 1: requester name/email, read-only (server re-derives them
 *    from the session — they are never sent from here)
 *  - Section 2: recipient info (district → upazila cascade from
 *    lib/bangladesh.js, 64 districts / 495 upazilas)
 *  - Section 3: donation details + submit
 *  POST /api/v1/donations; status is set to pending by the server, so no
 *  status field exists in this form (assignment §9).
 */
export default function CreateDonationRequestPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    recipientName: "",
    recipientDistrict: "",
    recipientUpazila: "",
    hospitalName: "",
    fullAddress: "",
    bloodGroup: "",
    donationDate: "",
    donationTime: "",
    requestMessage: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const upazilas = upazilasFor(form.recipientDistrict);

  const update = (name) => (event) => {
    const value = event.target.value;
    setForm((current) => {
      const next = { ...current, [name]: value };
      // District changed → the picked upazila no longer belongs to it.
      if (name === "recipientDistrict") next.recipientUpazila = "";
      return next;
    });
    setFieldErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");
    setFieldErrors({});
    setSubmitting(true);

    try {
      await apiFetch("/api/v1/donations", { method: "POST", body: form });
      toast.success("Donation request created — it is now pending.");
      router.push("/dashboard/my-donation-requests");
    } catch (error) {
      if (error.status === 422 && Array.isArray(error.errors)) {
        // Zod failures: { path, message }[] → show them under each field.
        const next = {};
        for (const item of error.errors) {
          if (item.path && !next[item.path]) next[item.path] = item.message;
        }
        setFieldErrors(next);
        setServerError(error.message || "Please fix the highlighted fields.");
      } else {
        setServerError(error.message || "Could not create the request. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-outline-strong bg-surface px-gutter-md py-3 font-body text-body-md text-on-surface placeholder:text-secondary-text focus:border-primary focus:ring-1 focus:ring-primary";

  const fieldError = (name) =>
    fieldErrors[name] ? (
      <span className="font-body text-body-sm text-danger">{fieldErrors[name]}</span>
    ) : null;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
          Create Donation Request
        </h1>
        <p className="mt-1 font-body text-body-md text-secondary-text">
          New requests are published immediately with Pending status.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-danger-container p-gutter-md font-body text-body-sm text-on-danger-container"
        >
          <MaterialIcon name="error" className="text-body-md" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg" noValidate={false}>
        {/* Section 1: Requester Information */}
        <section className="flex flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:p-gutter-xl">
          <h2 className="border-b border-outline pb-gutter-sm font-headline text-title-md text-on-surface">
            1. Requester Information
          </h2>
          <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">Requester Name</span>
              <input
                type="text"
                readOnly
                value={user?.name || ""}
                className="w-full cursor-not-allowed rounded-lg border border-outline bg-surface-container px-gutter-md py-3 font-body text-body-md text-secondary-text"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">Requester Email</span>
              <input
                type="email"
                readOnly
                value={user?.email || ""}
                className="w-full cursor-not-allowed rounded-lg border border-outline bg-surface-container px-gutter-md py-3 font-body text-body-md text-secondary-text"
              />
            </label>
          </div>
        </section>

        {/* Section 2: Recipient Information */}
        <section className="flex flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:p-gutter-xl">
          <h2 className="border-b border-outline pb-gutter-sm font-headline text-title-md text-on-surface">
            2. Recipient Information
          </h2>
          <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
            <label className="flex flex-col gap-gutter-xs md:col-span-2">
              <span className="font-label text-label-lg text-on-surface">
                Recipient Name <span className="text-danger">*</span>
              </span>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                placeholder="e.g., Farhana Rahman"
                value={form.recipientName}
                onChange={update("recipientName")}
                className={inputClass}
              />
              {fieldError("recipientName")}
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Recipient District <span className="text-danger">*</span>
              </span>
              <select
                required
                value={form.recipientDistrict}
                onChange={update("recipientDistrict")}
                className={inputClass}
              >
                <option value="" disabled>
                  Select district
                </option>
                {DISTRICTS.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
              {fieldError("recipientDistrict")}
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Recipient Upazila <span className="text-danger">*</span>
              </span>
              <select
                required
                disabled={!form.recipientDistrict}
                value={form.recipientUpazila}
                onChange={update("recipientUpazila")}
                className={inputClass}
              >
                <option value="" disabled>
                  {form.recipientDistrict ? "Select upazila" : "Select district first"}
                </option>
                {upazilas.map((upazila) => (
                  <option key={upazila} value={upazila}>
                    {upazila}
                  </option>
                ))}
              </select>
              {fieldError("recipientUpazila")}
            </label>

            <label className="flex flex-col gap-gutter-xs md:col-span-2">
              <span className="font-label text-label-lg text-on-surface">
                Hospital Name <span className="text-danger">*</span>
              </span>
              <input
                type="text"
                required
                minLength={2}
                maxLength={150}
                placeholder="e.g., Dhaka Medical College Hospital"
                value={form.hospitalName}
                onChange={update("hospitalName")}
                className={inputClass}
              />
              {fieldError("hospitalName")}
            </label>

            <label className="flex flex-col gap-gutter-xs md:col-span-2">
              <span className="font-label text-label-lg text-on-surface">
                Full Address <span className="text-danger">*</span>
              </span>
              <input
                type="text"
                required
                minLength={3}
                maxLength={200}
                placeholder="Ward, floor, road, and landmark"
                value={form.fullAddress}
                onChange={update("fullAddress")}
                className={inputClass}
              />
              {fieldError("fullAddress")}
            </label>
          </div>
        </section>

        {/* Section 3: Donation Details */}
        <section className="flex flex-col gap-gutter-md rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:p-gutter-xl">
          <h2 className="border-b border-outline pb-gutter-sm font-headline text-title-md text-on-surface">
            3. Donation Details
          </h2>
          <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Blood Group <span className="text-danger">*</span>
              </span>
              <select
                required
                value={form.bloodGroup}
                onChange={update("bloodGroup")}
                className={inputClass}
              >
                <option value="" disabled>
                  Select group
                </option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
              {fieldError("bloodGroup")}
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Donation Date <span className="text-danger">*</span>
              </span>
              <input
                type="date"
                required
                value={form.donationDate}
                onChange={update("donationDate")}
                className={inputClass}
              />
              {fieldError("donationDate")}
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Donation Time <span className="text-danger">*</span>
              </span>
              <input
                type="time"
                required
                value={form.donationTime}
                onChange={update("donationTime")}
                className={inputClass}
              />
              {fieldError("donationTime")}
            </label>

            <label className="flex flex-col gap-gutter-xs md:col-span-3">
              <span className="font-label text-label-lg text-on-surface">
                Request Message <span className="text-danger">*</span>
              </span>
              <textarea
                rows={3}
                required
                minLength={10}
                maxLength={1000}
                placeholder="Explain patient need, units required, and blood bank counter instructions..."
                value={form.requestMessage}
                onChange={update("requestMessage")}
                className={inputClass}
              />
              {fieldError("requestMessage")}
            </label>
          </div>
        </section>

        {/* Actions (export markup) */}
        <div className="flex items-center justify-end gap-gutter-sm">
          <Link
            href="/dashboard/my-donation-requests"
            className="rounded-lg border border-outline-strong bg-surface px-gutter-lg py-3 font-label text-label-lg text-on-surface hover:bg-surface-container"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-primary px-gutter-xl py-3 font-label text-label-lg text-on-primary shadow-sm hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit Donation Request"}
          </button>
        </div>
      </form>
    </div>
  );
}
