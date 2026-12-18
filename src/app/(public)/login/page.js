/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/context/AuthContext";
import Logo from "@/components/Logo";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * /login — rebuilt from bloodbridge_login/code.html (split-screen: editorial
 * left panel + form card right).
 *
 * Real flow (AUTHENTICATION_FLOW.md):
 *   1. authClient.signIn.email({ email, password, rememberMe })
 *   2. session cookie → refresh() → GET /auth/me (role/status from DB)
 *   3. redirect to ?next= (set by PrivateRoute) or /dashboard
 * Blocked accounts land on /dashboard and are stopped by PrivateRoute.
 */
export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading, refresh } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  /** Only internal paths are honored — never an external redirect. */
  function safeNext() {
    const next = new URLSearchParams(window.location.search).get("next");
    if (next && next.startsWith("/") && !next.startsWith("//")) return next;
    return "/dashboard";
  }

  // Already signed in? Skip the form.
  useEffect(() => {
    if (!authLoading && user) router.replace(safeNext());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user, router]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError("");
    setSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe,
      });

      if (error) {
        // Better Auth messages cover wrong credentials and the shared
        // 10/15-min rate limit (429) — shown verbatim.
        setServerError(error.message || "Invalid email or password.");
        return;
      }

      const profile = await refresh();
      if (!profile) {
        setServerError(
          "Signed in, but your profile could not be loaded. Please try again."
        );
        return;
      }

      router.push(safeNext());
    } catch {
      setServerError(
        "Cannot reach the server. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-outline-strong bg-surface pl-11 pr-gutter-md py-3 font-body text-body-md text-on-surface placeholder:text-secondary-text focus:border-primary focus:ring-1 focus:ring-primary";

  return (
    <div className="grid grid-cols-1 lg:min-h-[calc(100vh-5rem)] lg:grid-cols-12">
      {/* ---------- Left editorial visual panel ---------- */}
      <section className="relative flex min-h-[340px] flex-col justify-between overflow-hidden bg-primary p-gutter-lg text-on-primary sm:p-gutter-xl lg:col-span-6 lg:min-h-[calc(100vh-5rem)] lg:p-section-sm">
        <img
          src="https://lh3.googleusercontent.com/aida/ALJJyrAxcwN8mv23DiHO45AOqn4I42qTegZZEuaBYvCCziI_LVj5XJquOwkasEM4wHhbqzKTbrLd-VODM2pPMZOBBWTIi0uNumRqvYGk8ynyXcuMawOVUCukjmY5r09LG4n7Q3FXO-eRlsEfQJjNBY1d69_sI8_Q8ObaEnbvbuVp5Jzdo1WLdDicKt3I4JEF7vsHeaOvYUp_-_iDNoGKskGjhlCBYkDGMjNuGODVDlVd9NdKkstnyEfNnpMqyg"
          alt="Healthcare coordinator reviewing donor availability on a tablet"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/70 to-primary/50" />

        {/* Brand + back link */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-on-primary"
          >
            <Logo size={36} onDark />
            <span className="font-headline text-title-lg text-on-primary">
              BloodBridge
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1 font-label text-label-lg text-primary-container hover:text-on-primary"
          >
            <MaterialIcon name="arrow_back" className="text-body-md" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Editorial copy */}
        <div className="relative z-10 my-auto flex max-w-lg flex-col gap-gutter-md py-gutter-xl">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-surface/15 px-3 py-1 font-label text-label-md text-on-primary">
            <span className="h-2 w-2 rounded-full bg-secondary" aria-hidden="true" />
            <span>Connecting Lives Through Every Drop</span>
          </span>
          <h1 className="font-display text-headline-lg-mobile text-balance text-on-primary lg:text-headline-lg">
            Your presence in the network brings families closer to relief.
          </h1>
          <p className="max-w-prose font-body text-body-md text-primary-container">
            Sign in to manage your donor availability, respond to nearby
            hospital requests, and track your donation milestones.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-gutter-lg border-t border-on-primary/20 pt-gutter-md text-body-sm text-primary-container">
          <span>14,820+ Verified Donors</span>
          <span>·</span>
          <span>64 Districts Active</span>
        </div>
      </section>

      {/* ---------- Right form panel ---------- */}
      <section className="flex items-center justify-center p-gutter-lg sm:p-gutter-xl lg:col-span-6 lg:p-section-sm">
        <div className="flex w-full max-w-md flex-col gap-gutter-lg rounded-card border border-outline bg-surface p-gutter-lg shadow-sm sm:p-gutter-xl">
          <div>
            <h2 className="mb-gutter-xs font-headline text-headline-md text-on-surface">
              Welcome back
            </h2>
            <p className="font-body text-body-md text-secondary-text">
              Enter your email and password to access your BloodBridge account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            {/* Email */}
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Email address <span className="text-danger">*</span>
              </span>
              <div className="relative flex items-center">
                <MaterialIcon
                  name="mail"
                  className="pointer-events-none absolute left-3.5 text-title-md text-secondary-text"
                />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="nusrat@bloodbridge.org"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={inputClass}
                />
              </div>
            </label>

            {/* Password */}
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="login-password"
                className="font-label text-label-lg text-on-surface"
              >
                Password <span className="text-danger">*</span>
              </label>
              <div className="relative flex items-center">
                <MaterialIcon
                  name="lock"
                  className="pointer-events-none absolute left-3.5 text-title-md text-secondary-text"
                />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-2 inline-flex h-9 w-9 items-center justify-center rounded-md text-secondary-text hover:bg-surface-container hover:text-on-surface"
                >
                  <MaterialIcon
                    name={showPassword ? "visibility_off" : "visibility"}
                    className="text-title-md"
                  />
                </button>
              </div>
            </div>

            {/* Remember me */}
            <label className="inline-flex cursor-pointer select-none items-center gap-gutter-sm pt-gutter-xs">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              <span className="font-body text-body-sm text-secondary-text">
                Remember me on this device
              </span>
            </label>

            {/* Server error (bad credentials, 429, network) */}
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg bg-danger-container p-gutter-md font-body text-body-sm text-on-danger-container"
              >
                <MaterialIcon name="error" className="text-body-md" />
                <span>{serverError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-gutter-xs inline-flex w-full items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-lg py-3.5 font-label text-label-lg text-on-primary shadow-sm transition-opacity duration-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50"
            >
              <span>{submitting ? "Signing in…" : "Login"}</span>
            </button>
          </form>

          <div className="border-t border-outline pt-gutter-md text-center">
            <p className="font-body text-body-sm text-secondary-text">
              New to BloodBridge?
              <Link
                href="/register"
                className="ml-1 font-label text-label-lg text-primary hover:underline"
              >
                Join as a Donor
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
