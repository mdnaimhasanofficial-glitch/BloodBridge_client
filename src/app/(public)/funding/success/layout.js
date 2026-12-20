/** Private result page — never indexed by search engines. */
export const metadata = {
  title: "Payment Submitted",
  robots: { index: false, follow: false },
};

export default function FundingSuccessLayout({ children }) {
  return children;
}
