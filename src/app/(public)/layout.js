import PublicLayout from "@/components/layout/PublicLayout";

/** All public routes share the sticky header + footer. */
export default function PublicRouteGroupLayout({ children }) {
  return <PublicLayout>{children}</PublicLayout>;
}
