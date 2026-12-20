/** Private funding page — never indexed by search engines. */
export const metadata = {
  title: "Funding",
  description:
    "Support BloodBridge's mission with a secure contribution through Stripe Checkout.",
  robots: { index: false, follow: false },
};

export default function FundingLayout({ children }) {
  return children;
}
