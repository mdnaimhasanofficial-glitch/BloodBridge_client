"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { uploadToImageBB, hasImageBBKey } from "@/lib/imagebb";
import { DISTRICTS, BLOOD_GROUPS, upazilasFor } from "@/lib/bangladesh";
import BloodGroupBadge from "@/components/BloodGroupBadge";
import MaterialIcon from "@/components/MaterialIcon";
import StatusBadge from "@/components/StatusBadge";

/**
 * Profile (assignment §4 — "Profile page with edit option"; design export
 * bloodbridge_donor_profile / screen 12).
 *
 * Data source: GET /api/v1/auth/me through AuthContext — no local mock.
 * View mode is read-only; "Edit Profile" unlocks the five editable fields
 * (name, avatar, blood group, district, upazila). Email, account status and
 * account role are always read-only — the backend strips them too
 * (PATCH /api/v1/users/profile). Avatar uploads go client-side to ImageBB
 * and only the resulting URL is saved.
 */
const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1);

const inputClass =
  "w-full rounded-lg border border-outline-strong bg-surface px-gutter-md py-3 font-body text-body-md text-on-surface placeholder:text-secondary-text focus:border-primary focus:ring-1 focus:ring-primary";

const readOnlyClass =
  "w-full cursor-not-allowed rounded-lg border border-outline bg-surface-container px-gutter-md py-3 font-body text-body-md text-secondary-text";

const emptyAvatar = { url: null, preview: null, status: null, message: "" };

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, fetchProfile } = useAuth();

  const [mode, setMode] = useState("view"); // view | edit
  const [form, setForm] = useState({ name: "", bloodGroup: "", district: "", upazila: "" });
  const [avatar, setAvatar] = useState(emptyAvatar);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const fileInputRef = useRef(null);

  if (loading) return <p className="font-body text-body-md text-secondary-text">Loading profile…</p>;
  if (!user) return null; // PrivateRoute redirects to /login

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleDistrictChange = (event) => {
    const district = event.target.value;
    setForm((current) => ({ ...current, district, upazila: "" }));
  };

  const enterEdit = () => {
    setForm({
      name: user.name,
      bloodGroup: user.bloodGroup,
      district: user.district,
      upazila: user.upazila,
    });
    setAvatar(emptyAvatar);
    setServerError("");
    setFieldErrors({});
    setMode("edit");
  };

  const cancelEdit = () => {
    setAvatar(emptyAvatar);
    setServerError("");
    setFieldErrors({});
    setMode("view");
  };

  const handleAvatarSelect = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow re-selecting the same file
    if (!file) return;

    setServerError("");
    setFieldErrors({});

    if (file.size > 2 * 1024 * 1024) {
      setAvatar({ ...emptyAvatar, status: "error", message: "Image must be 2 MB or smaller." });
      return;
    }

    // Local preview while the real upload runs (same as registration).
    const reader = new FileReader();
    reader.onload = (loadEvent) =>
      setAvatar((current) => ({ ...current, preview: loadEvent.target.result }));
    reader.readAsDataURL(file);

    if (!hasImageBBKey()) {
      setAvatar({
        ...emptyAvatar,
        status: "unavailable",
        message: "Image upload is not configured yet.",
      });
      return;
    }

    setAvatar((current) => ({ ...current, status: "uploading", message: "Uploading photo…" }));
    try {
      const url = await uploadToImageBB(file);
      setAvatar({ url, preview: null, status: "done", message: "New photo ready to save." });
    } catch (error) {
      setAvatar({ ...emptyAvatar, status: "error", message: error.message });
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setServerError("");
    setFieldErrors({});
    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        bloodGroup: form.bloodGroup,
        district: form.district,
        upazila: form.upazila,
      };
      // Only send the avatar when a new one was uploaded this session.
      if (avatar.url) payload.image = avatar.url;

      await apiFetch("/api/v1/users/profile", { method: "PATCH", body: payload });

      await fetchProfile(); // reload the saved profile into AuthContext
      toast.success("Profile updated.");
      setAvatar(emptyAvatar);
      setMode("view");
    } catch (error) {
      if (error.status === 401) {
        toast.error("Your session has expired. Please sign in again.");
        router.replace(`/login?next=${encodeURIComponent("/dashboard/profile")}`);
        return;
      }
      if (error.status === 400 && Array.isArray(error.errors)) {
        setFieldErrors(
          Object.fromEntries(error.errors.map((issue) => [issue.path, issue.message]))
        );
      }
      setServerError(error.message || "Could not save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const fieldError = (name) =>
    fieldErrors[name] ? (
      <span className="font-body text-body-sm text-danger">{fieldErrors[name]}</span>
    ) : null;

  const avatarSrc = avatar.preview || avatar.url || user.image;
  const roleLabel = capitalize(user.role);

  const detailRow = (label, value) => (
    <div className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-lg text-secondary-text">{label}</span>
      <span className="font-body text-body-md text-on-surface">{value}</span>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-gutter-lg">
      {/* Header + edit toggle */}
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            Profile
          </h1>
          <p className="mt-1 font-body text-body-md text-secondary-text">
            View and manage your donor information.
          </p>
        </div>
        {mode === "view" && (
          <button
            type="button"
            onClick={enterEdit}
            className="flex items-center gap-2 rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary hover:opacity-95"
          >
            <MaterialIcon name="edit" className="text-body-md" />
            Edit Profile
          </button>
        )}
      </div>

      {/* Identity card: avatar, badges, name, email · location */}
      <section className="rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:p-gutter-xl">
        <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center">
          <div className="relative self-center sm:self-start">
            <span className="flex size-24 items-center justify-center overflow-hidden rounded-full bg-surface-container">
              {avatarSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarSrc}
                  alt={`${user.name}'s avatar`}
                  className="size-24 rounded-full object-cover"
                />
              ) : (
                <MaterialIcon name="person" className="text-4xl text-secondary-text" />
              )}
            </span>

            {mode === "edit" && (
              <label
                className="absolute inset-0 flex size-24 cursor-pointer items-center justify-center rounded-full bg-black/40 text-white opacity-0 transition hover:opacity-100"
                title="Change photo"
              >
                <MaterialIcon name="photo_camera" className="text-2xl" />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarSelect}
                />
              </label>
            )}
            {avatar.status === "uploading" && (
              <span className="absolute inset-0 flex size-24 items-center justify-center rounded-full bg-black/40">
                <MaterialIcon name="progress_activity" className="animate-spin text-2xl text-white" />
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col gap-gutter-sm text-center sm:text-left">
            <div className="flex flex-wrap justify-center gap-gutter-xs sm:justify-start">
              <StatusBadge status={user.status} />
              <span className="inline-flex items-center rounded-full bg-success-container px-3 py-1 text-label-md font-semibold text-on-success-container">
                {roleLabel}
              </span>
            </div>
            <h2 className="font-headline text-title-lg text-on-surface">{user.name}</h2>
            <p className="font-body text-body-md text-secondary-text">
              {user.email} · {user.district}, {user.upazila}
            </p>
            {avatar.message && (
              <p
                className={`font-body text-body-sm ${
                  avatar.status === "error" ? "text-danger" : "text-secondary-text"
                }`}
              >
                {avatar.message}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Details (view) / form (edit) */}
      <section className="rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:p-gutter-xl">
        {serverError && (
          <div
            role="alert"
            className="mb-gutter-md flex items-start gap-2 rounded-lg bg-danger-container p-gutter-md font-body text-body-sm text-on-danger-container"
          >
            <MaterialIcon name="error" className="text-body-md" />
            <span>{serverError}</span>
          </div>
        )}

        {mode === "view" ? (
          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2">
            {detailRow("Full Name", user.name)}
            {detailRow("Email Address", user.email)}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-secondary-text">Blood Group</span>
              <span>
                <BloodGroupBadge group={user.bloodGroup} />
              </span>
            </div>
            {detailRow("District", user.district)}
            {detailRow("Upazila", user.upazila)}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-secondary-text">Account Status</span>
              <span>
                <StatusBadge status={user.status} />
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-secondary-text">Account Role</span>
              <span className="font-body text-body-md text-on-surface">{roleLabel}</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex flex-col gap-gutter-lg">
            <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Full Name</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={form.name}
                  onChange={update("name")}
                  className={inputClass}
                />
                {fieldError("name")}
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">
                  Email Address{" "}
                  <span className="font-body text-body-sm text-secondary-text">
                    (Always Read-Only)
                  </span>
                </span>
                <input type="email" value={user.email} readOnly className={readOnlyClass} />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Blood Group</span>
                <select
                  required
                  value={form.bloodGroup}
                  onChange={update("bloodGroup")}
                  className={inputClass}
                >
                  <option value="" disabled>
                    Select blood group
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
                <span className="font-label text-label-lg text-on-surface">District</span>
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
                {fieldError("district")}
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Upazila</span>
                <select
                  required
                  value={form.upazila}
                  onChange={update("upazila")}
                  disabled={!form.district}
                  className={inputClass}
                >
                  <option value="" disabled>
                    {form.district ? "Select upazila" : "Select a district first"}
                  </option>
                  {upazilasFor(form.district).map((upazila) => (
                    <option key={upazila} value={upazila}>
                      {upazila}
                    </option>
                  ))}
                </select>
                {fieldError("upazila")}
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Account Status</span>
                <input type="text" value={capitalize(user.status)} readOnly className={readOnlyClass} />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-on-surface">Account Role</span>
                <input type="text" value={roleLabel} readOnly className={readOnlyClass} />
              </label>
            </div>

            <div className="flex flex-wrap justify-end gap-gutter-md">
              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className="rounded-lg border border-outline-strong bg-surface px-gutter-lg py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary hover:opacity-95 disabled:opacity-60"
              >
                {saving && (
                  <MaterialIcon name="progress_activity" className="animate-spin text-body-md" />
                )}
                {saving ? "Saving…" : "Save Profile"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
