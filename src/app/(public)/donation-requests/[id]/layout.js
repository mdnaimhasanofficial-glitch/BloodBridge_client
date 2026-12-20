/** Private request details — never indexed by search engines. */
export const metadata = {
  title: "Donation Request Details",
  robots: { index: false, follow: false },
};

export default function DonationRequestDetailsLayout({ children }) {
  return children;
}
