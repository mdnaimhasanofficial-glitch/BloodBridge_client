export const metadata = {
  title: "Search Donors",
  description:
    "Search verified, eligible BloodBridge donors by blood group, district, and upazila.",
  alternates: { canonical: "/search" },
  openGraph: {
    title: "Search Donors | BloodBridge",
    description:
      "Search verified, eligible BloodBridge donors by blood group, district, and upazila.",
    url: "/search",
  },
};

export default function SearchLayout({ children }) {
  return children;
}
