/** Private result page — never indexed by search engines. */
export const metadata = {
  title: "Payment Canceled",
  robots: { index: false, follow: false },
};

export default function FundingCancelLayout({ children }) {
  return children;
}
