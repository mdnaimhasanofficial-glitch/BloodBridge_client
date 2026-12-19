"use client";

import Link from "next/link";
import { useState } from "react";

import { useAuth } from "@/context/AuthContext";
import { BLOOD_GROUPS, DISTRICTS, upazilasFor } from "@/lib/bangladesh";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * The donation-request form shared by Create (screen 9) and Edit (screen
 * 10) — the exports are the same three sections, only the prefilled values
 * and submit label differ.
 *
 * The parent owns the API call: it passes `submitting` and an async
 * `onSubmit(values)` that may throw an ApiError. This component maps 400
 * zod failures to inline field messages and everything else to the banner,
 * so both pages render errors identically.
 */
const FIELDS = [
  "recipientName",
  "recipientDistrict",
  "recipientUpazila",
  "hospitalName",
  "fullAddress",
  "bloodGroup",
  "donationDate",
  "donationTime",
  "requestMessage",
];

export default function DonationRequestForm({
  initialValues,
  submitLabel,
  submitting = false,
  onSubmit,
}) {
  const { user } = useAuth();
  const [form, setForm] = useState(() => {
    const source = initialValues || {};
    const values = {};
    for (const field of FIELDS) values[field] = source[field] || "";
    return values;
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");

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

    try {
      await onSubmit(form);
    } catch (error) {
      if (error.status === 400 && Array.isArray(error.errors)) {
        // Zod failures (400 per ERROR_HANDLING.md): { path, message }[] → under each field.
        const next = {};
        for (const item of error.errors) {
          if (item.path && !next[item.path]) next[item.path] = item.message;
        }
        setFieldErrors(next);
        setServerError(error.message || "Please fix the highlighted fields.");
      } else {
        setServerError(error.message || "Could not save the request. Please try again.");
      }
    }
  };

  const inputClass =
    "w-full rounded-lg border border-outline-strong bg-surface px-gutter-md py-3 font-body text-body-md text-on-surface placeholder:text-secondary-text focus:border-primary focus:ring-1 focus:ring-primary";

  const fieldError = (name) =>
    fieldErrors[name] ? (
      <span className="font-body text-body-sm text-danger">{fieldErrors[name]}</span>
    ) : null;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-danger-container p-gutter-md font-body text-body-sm text-on-danger-container"
        >
          <MaterialIcon name="error" className="text-body-md" />
          <span>{serverError}</span>
        </div>
      )}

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
          {submitting ? "Submitting..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
