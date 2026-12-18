import OverviewHome from "@/components/dashboard/OverviewHome";

/**
 * Volunteer dashboard home (assignment 4.3: "same page like Admin
 * Dashboard → Home Page") — rebuilt from
 * bloodbridge_volunteer_dashboard_home/code.html: welcome + stat cards +
 * "Donation Analytics" chart. The volunteer export shows no Recent
 * Requests / Recent Users cards (the admin export does) — each export is
 * followed per role (docs/DESIGN_GAPS.md).
 */
export default function VolunteerHome() {
  return (
    <OverviewHome
      subtitle="Coordinate active blood donation requests and track community readiness across districts."
      chartTitle="Donation Analytics"
    />
  );
}
