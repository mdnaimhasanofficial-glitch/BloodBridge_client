export const metadata = {
  title: "Public Donation Requests",
  description:
    "Browse verified pending blood donation requests by blood group and district, and respond to help patients in need.",
  alternates: { canonical: "/donation-requests" },
  openGraph: {
    title: "Public Donation Requests | BloodBridge",
    description:
      "Browse verified pending blood donation requests by blood group and district.",
    url: "/donation-requests",
  },
};

export default function DonationRequestsLayout({ children }) {
  return children;
}
