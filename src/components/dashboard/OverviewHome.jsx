"use client";

import { useCallback, useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import StatCards from "@/components/dashboard/StatCards";
import WeeklyChart from "@/components/dashboard/WeeklyChart";

/**
 * Shared admin/volunteer dashboard home (assignment 4.2 / 4.3): welcome
 * copy, the 3 stat cards from GET /api/v1/dashboard/stats, and the
 * analytics chart. The admin export adds Recent Requests / Recent Users
 * cards — passed in as children; the volunteer export has no lists
 * (docs/DESIGN_GAPS.md).
 */
export default function OverviewHome({ subtitle, chartTitle, children }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await apiFetch("/api/v1/dashboard/stats");
      setStats(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      {/* Welcome (export markup) */}
      <div>
        <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
          Your Community, Your Impact.
        </h1>
        <p className="mt-1 font-body text-body-md text-secondary-text">{subtitle}</p>
      </div>

      <StatCards stats={stats} loading={loading} error={error} onRetry={load} />

      <WeeklyChart title={chartTitle} />

      {children}
    </>
  );
}
