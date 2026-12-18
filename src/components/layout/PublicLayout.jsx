import PublicHeader from "@/components/layout/PublicHeader";
import Footer from "@/components/layout/Footer";

/** Chrome for every public route (login, register, home, search, funding…). */
export default function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
