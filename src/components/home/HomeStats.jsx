"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { apiFetch } from "@/lib/api";
import MaterialIcon from "@/components/MaterialIcon";

/**
 * Live homepage statistics from GET /api/v1/stats/public.
 * One shared poller feeds every stat block so the hero, availability cards,
 * network pulse, and impact cards stay in sync and refresh in real time.
 */

const REFRESH_MS = 15000;
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const HomeStatsContext = createContext(null);

export function HomeStatsProvider({ children }) {
  const [stats, setStats] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [error, setError] = useState("");
  const requestSeq = useRef(0);
  const hasStats = useRef(false);

  const load = useCallback(async () => {
    const seq = ++requestSeq.current;
    try {
      const { data } = await apiFetch("/api/v1/stats/public", { auth: false });
      if (seq !== requestSeq.current) return;
      hasStats.current = true;
      setStats(data);
      setError("");
      setState("ready");
    } catch (err) {
      if (seq !== requestSeq.current) return;
      setError(err.message);
      if (!hasStats.current) setState("error");
    }
  }, []);

  useEffect(() => {
    // Initial async fetch on mount; state updates happen after the await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, REFRESH_MS);
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("focus", refreshWhenVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("focus", refreshWhenVisible);
    };
  }, [load]);

  return (
    <HomeStatsContext.Provider
      value={{
        stats,
        state,
        error,
        reload: load,
      }}
    >
      {children}
    </HomeStatsContext.Provider>
  );
}

function useHomeStats() {
  return useContext(HomeStatsContext) || { stats: null, state: "loading", error: "", reload: () => {} };
}

const formatCount = (value) => (Number.isFinite(value) ? value.toLocaleString("en-US") : "—");

export function CommunityStats() {
  const { stats } = useHomeStats();
  return (
    <div className="grid grid-cols-3 gap-gutter-md border-t border-outline pt-gutter-lg">
      <div>
        <p className="font-stat text-title-lg tabular-nums text-on-surface">
          {formatCount(stats?.totalDonors)}
        </p>
        <p className="font-body text-body-sm text-secondary-text">Verified Donors</p>
      </div>
      <div>
        <p className="font-stat text-title-lg tabular-nums text-on-surface">
          {formatCount(stats?.completedRequests)}
        </p>
        <p className="font-body text-body-sm text-secondary-text">Lives Supported</p>
      </div>
      <div>
        <p className="font-stat text-title-lg tabular-nums text-tertiary">
          {formatCount(stats?.activeRequests)}
        </p>
        <p className="font-body text-body-sm text-secondary-text">Active Requests</p>
      </div>
    </div>
  );
}

export function LivePulse() {
  const { stats, state } = useHomeStats();

  let message = "Loading live network pulse…";
  if (stats) {
    if (stats.pendingRequests === 0) {
      message = "No pending requests right now";
    } else {
      const noun = stats.pendingRequests === 1 ? "request needs" : "requests need";
      message = `${formatCount(stats.pendingRequests)} pending ${noun} donors`;
    }
  } else if (state === "error") {
    message = "Live network pulse unavailable";
  }

  return <span>{message}</span>;
}

export function BloodAvailability() {
  const { stats } = useHomeStats();
  const districtText = stats
    ? `${formatCount(stats.districtsCovered)} district${stats.districtsCovered === 1 ? "" : "s"}`
    : "Bangladesh";

  return (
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
              Real-time donor readiness across {districtText}. Select a blood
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
          {BLOOD_GROUPS.map((group) => {
            const count = stats?.donorsByBloodGroup?.[group];
            const hasDonors = Number.isFinite(count) && count > 0;
            const dot = !stats ? "bg-outline-strong" : hasDonors ? "bg-success" : "bg-danger";
            const label = !stats
              ? "Loading…"
              : hasDonors
                ? count === 1
                  ? "Active donor"
                  : "Active donors"
                : "No active donors";

            return (
              <Link
                key={group}
                href={`/donation-requests?group=${encodeURIComponent(group)}`}
                className="flex flex-col gap-gutter-sm rounded-card border border-outline bg-surface-ivory p-gutter-md transition-colors duration-state-change ease-state-change hover:border-primary"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center justify-center rounded-md bg-primary px-2.5 py-1 font-headline text-title-md tabular-nums text-on-primary">
                    {group}
                  </span>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${dot}`}
                    aria-label={`${group} availability`}
                  />
                </div>
                <div>
                  <p className="font-stat text-title-lg tabular-nums text-on-surface">
                    {formatCount(count)}
                  </p>
                  <p className="font-body text-body-sm text-secondary-text">{label}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function LoginStats() {
  const { stats } = useHomeStats();
  return (
    <>
      <span>
        {stats ? `${formatCount(stats.totalDonors)}+` : "—"} Verified Donors
      </span>
      <span>·</span>
      <span>
        {stats ? formatCount(stats.districtsCovered) : "—"} Districts Active
      </span>
    </>
  );
}

export function ImpactStats() {
  const { stats } = useHomeStats();
  const completionRate = stats ? `${stats.completionRate}%` : "—";

  return (
    <div className="grid grid-cols-1 gap-gutter-md pt-gutter-sm sm:grid-cols-3">
      <div className="rounded-card border border-outline bg-surface p-gutter-lg">
        <p className="font-stat text-stat-lg-mobile tabular-nums text-primary lg:text-stat-lg">
          {completionRate}
        </p>
        <p className="mt-1 font-body text-body-sm text-secondary-text">
          Request completion rate
        </p>
      </div>
      <div className="rounded-card border border-outline bg-surface p-gutter-lg">
        <p className="font-stat text-stat-lg-mobile tabular-nums text-tertiary lg:text-stat-lg">
          {formatCount(stats?.totalRequests)}
        </p>
        <p className="mt-1 text-balance font-body text-body-sm text-secondary-text">
          Total blood requests received
        </p>
      </div>
      <div className="rounded-card border border-outline bg-surface p-gutter-lg">
        <p className="font-stat text-stat-lg-mobile tabular-nums text-on-surface lg:text-stat-lg">
          {formatCount(stats?.districtsCovered)}
        </p>
        <p className="mt-1 font-body text-body-sm text-secondary-text">
          Districts with active donors
        </p>
      </div>
    </div>
  );
}
