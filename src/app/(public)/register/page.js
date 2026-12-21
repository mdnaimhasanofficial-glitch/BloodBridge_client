"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/context/AuthContext";
import { uploadToImageBB, hasImageBBKey } from "@/lib/imagebb";
import { BLOOD_GROUPS, DISTRICTS, upazilasFor } from "@/lib/bangladesh";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * /register — rebuilt from bloodbridge_register/code.html.
 * Real flow (AUTHENTICATION_FLOW.md):
 *   1. optional avatar → ImageBB URL (public key in .env.local)
 *   2. authClient.signUp.email({ name, email, password, image, bloodGroup,
 *      district, upazila }) — role/status are server-set, never sent
 *   3. session cookie → refresh() loads /auth/me → /dashboard
 * Confirm-password match is client-side only (never sent to the server).
 */
export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    bloodGroup: "",
    district: "",
    upazila: "",
  });
  const [avatar, setAvatar] = useState({
    url: null,
    preview: null,
    status: null, // "uploading" | "done" | "error" | "unavailable"
    message: "",
  });
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const confirmMismatch =
    confirmTouched && form.confirm.length > 0 && form.password !== form.confirm;

  const handleDistrictChange = (event) => {
    const district = event.target.value;
    setForm((current) => ({ ...current, district, upazila: "" }));
  };

  const handleAvatarSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setServerError("");

    if (file.size > 2 * 1024 * 1024) {
      setAvatar({ url: null, preview: null, status: "error", message: "Image must be 2 MB or smaller." });
      return;
    }

    // Local preview (design behavior) while the real upload runs.
    const reader = new FileReader();
    reader.onload = (loadEvent) =>
      setAvatar((current) => ({ ...current, preview: loadEvent.target.result }));
    reader.readAsDataURL(file);

    if (!hasImageBBKey()) {
      setAvatar((current) => ({
        ...current,
        url: null,
        status: "unavailable",
        message: "Image upload is not configured yet — you can add a photo later in your profile.",
      }));
      return;
    }

    setAvatar((current) => ({ ...current, status: "uploading", message: "Uploading photo…" }));
    try {
      const url = await uploadToImageBB(file);
      setAvatar({ url, preview: null, status: "done", message: file.name });
    } catch (error) {
      setAvatar({ url: null, preview: null, status: "error", message: error.message });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");
    setConfirmTouched(true);

    if (form.password !== form.confirm) return; // design's inline error covers it

    setSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        image: avatar.url || undefined,
        bloodGroup: form.bloodGroup,
        district: form.district,
        upazila: form.upazila,
      });

      if (error) {
        setServerError(error.message || "Registration failed. Please try again.");
        return;
      }

      // Session cookie is set — load the profile, then enter the dashboard.
      await refresh();
      router.push("/dashboard");
    } catch {
      setServerError("Cannot reach the server. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-outline-strong bg-surface px-gutter-md py-3 font-body text-body-md text-on-surface placeholder:text-secondary-text focus:border-primary focus:ring-1 focus:ring-primary";

  return (
    <section className="py-section-sm lg:py-gutter-xl">
      <div className="mx-auto max-w-3xl px-gutter-md sm:px-gutter-lg">
        <div className="mb-gutter-xl">
          <span className="mb-gutter-sm inline-flex items-center gap-1.5 rounded-full bg-tertiary-container px-3 py-1 font-label text-label-md text-on-tertiary-container">
            <span className="h-1.5 w-1.5 rounded-full bg-tertiary" aria-hidden="true" />
            <span>Donor Registration</span>
          </span>
          <h1 className="mb-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            Become a Verified Blood Donor
          </h1>
          <p className="font-body text-body-md text-secondary-text">
            Fields marked with <span className="text-danger">*</span> are
            required so nearby hospitals can match your blood group accurately.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-gutter-lg rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:p-gutter-xl"
        >
          {/* Avatar upload */}
          <div className="flex flex-col gap-gutter-md border-b border-outline pb-gutter-lg sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-outline-strong bg-surface-container text-secondary-text">
              {avatar.preview || avatar.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatar.preview || avatar.url}
                  alt="Selected avatar preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <MaterialIcon name="person" className="text-headline-md" />
              )}
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <span className="font-label text-label-lg text-on-surface">
                Profile Photo (Avatar)
              </span>
              <p
                className={`font-body text-body-sm ${
                  avatar.status === "error"
                    ? "text-danger"
                    : avatar.status === "unavailable"
                      ? "text-on-warning-container"
                      : "text-secondary-text"
                }`}
              >
                {avatar.message ||
                  "PNG or JPG up to 2 MB. Optional, helps hospital coordinators recognize donors."}
              </p>
              <div className="flex items-center gap-gutter-sm pt-gutter-xs">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-strong bg-surface-ivory px-3.5 py-2 font-label text-label-md text-on-surface transition-colors hover:bg-surface-container">
                  <MaterialIcon name="upload" className="text-body-md" />
                  <span>Upload Avatar</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    className="sr-only"
                    onChange={handleAvatarSelect}
                  />
                </label>
                {avatar.status === "done" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-1 font-label text-label-md text-on-success-container">
                    <MaterialIcon name="check_circle" className="text-body-sm" />
                    <span>Photo attached</span>
                  </span>
                )}
                {avatar.status === "uploading" && (
                  <span className="inline-flex items-center gap-1 font-label text-label-md text-secondary-text">
                    <MaterialIcon name="progress_activity" className="animate-spin text-body-sm" />
                    <span>Uploading…</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Two-column responsive grid */}
          <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Full name <span className="text-danger">*</span>
              </span>
              <input
                type="text"
                required
                placeholder="Dr. Nusrat Jahan"
                value={form.name}
                onChange={update("name")}
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Email address <span className="text-danger">*</span>
              </span>
              <input
                type="email"
                required
                placeholder="nusrat@bloodbridge.org"
                value={form.email}
                onChange={update("email")}
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-gutter-xs md:col-span-2">
              <span className="font-label text-label-lg text-on-surface">
                Blood group <span className="text-danger">*</span>
              </span>
              <select
                required
                value={form.bloodGroup}
                onChange={update("bloodGroup")}
                className={inputClass}
              >
                <option value="" disabled>
                  Select your blood group
                </option>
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
                value={form.district}
                onChange={handleDistrictChange}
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
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Upazila <span className="text-danger">*</span>
              </span>
              <select
                required
                value={form.upazila}
                onChange={update("upazila")}
                disabled={!form.district}
                className={inputClass}
              >
                <option value="" disabled>
                  Select upazila
                </option>
                {upazilasFor(form.district).map((upazila) => (
                  <option key={upazila} value={upazila}>
                    {upazila}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Password <span className="text-danger">*</span>
              </span>
              <input
                type="password"
                required
                minLength={8}
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={update("password")}
                className={inputClass}
              />
              <span className="font-body text-body-sm text-secondary-text">
                Use at least 8 characters.
              </span>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Confirm password <span className="text-danger">*</span>
              </span>
              <input
                type="password"
                required
                placeholder="Re-enter your password"
                aria-describedby="confirm-error"
                aria-invalid={confirmMismatch || undefined}
                value={form.confirm}
                onChange={(event) => {
                  setConfirmTouched(true);
                  setForm((current) => ({ ...current, confirm: event.target.value }));
                }}
                className={inputClass}
              />
              <span
                id="confirm-error"
                role="alert"
                hidden={!confirmMismatch}
                className="font-body text-body-sm text-danger"
              >
                Passwords do not match. Please re-enter.
              </span>
            </label>
          </div>

          {/* Server error (422 duplicate, 429 rate limit, network) */}
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-danger-container p-gutter-md font-body text-body-sm text-on-danger-container"
            >
              <MaterialIcon name="error" className="text-body-md" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="flex flex-col justify-between gap-gutter-md border-t border-outline pt-gutter-md sm:flex-row sm:items-center">
            <p className="font-body text-body-sm text-secondary-text">
              Already registered?
              <Link
                href="/login"
                className="ml-1 font-label text-label-lg text-primary hover:underline"
              >
                Login here
              </Link>
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-xl py-3.5 font-label text-label-lg text-on-primary shadow-sm transition-opacity duration-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50"
            >
              <span>{submitting ? "Creating Account…" : "Create Donor Account"}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
