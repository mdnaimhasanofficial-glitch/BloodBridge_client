"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";

import { useAuth } from "@/context/AuthContext";
import Logo from "@/components/Logo";
import MaterialIcon from "@/components/MaterialIcon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

/** Primary nav links shared by desktop bar + mobile drawer. */
const LINKS = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/search", label: "Search Donors" },
];

/**
 * Active-link plumbing (Next instant-navigation rule): a dynamic route's URL
 * is unknown while the static shell is prerendered, so the usePathname read
 * lives in LiveNavLinkItems behind a Suspense boundary. The fallback renders
 * the exact same links with inactive styling — deterministic, no markup
 * duplication; on static routes the shell already includes the active state.
 */
function NavLinkItems({
  links,
  pathname,
  onClick,
  itemClassName,
  activeClassName,
  inactiveClassName,
}) {
  return links.map((link) => {
    const isActive =
      pathname != null &&
      (link.href === "/" ? pathname === "/" : pathname.startsWith(link.href));
    return (
      <Link
        key={link.href}
        href={link.href}
        onClick={onClick}
        className={`${itemClassName} ${
          isActive ? activeClassName : inactiveClassName
        }`}
      >
        {link.label}
      </Link>
    );
  });
}

function LiveNavLinkItems(props) {
  const pathname = usePathname();
  return <NavLinkItems {...props} pathname={pathname} />;
}

function NavLinkGroup(props) {
  return (
    <Suspense fallback={<NavLinkItems {...props} pathname={null} />}>
      <LiveNavLinkItems {...props} />
    </Suspense>
  );
}

/**
 * Sticky public header. Two states:
 *  - logged out: the exact markup of the homepage design export
 *  - logged in: design-consistent composition (gap G2) — adds the Funding
 *    link (assignment §5) and an avatar dropdown instead of Login/Join.
 * Active link = burgundy text + 2px underline (design active nav).
 */
export default function PublicHeader() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = user ? [...LINKS, { href: "/funding", label: "Funding" }] : [...LINKS, { href: "/login", label: "Login" }];

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-outline bg-surface">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-lg px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          onClick={() => setMenuOpen(false)}
        >
          <Logo size={36} />
          <span className="flex flex-col">
            <span className="font-headline text-title-md leading-none text-on-surface">
              BloodBridge
            </span>
            <span className="font-body text-label-md text-secondary-text">
              Donor Network
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Primary" className="hidden items-center gap-gutter-xl lg:flex">
          <NavLinkGroup
            links={links}
            itemClassName="font-label text-label-lg transition-colors duration-state-change ease-state-change"
            activeClassName="border-b-2 border-primary py-1 text-primary"
            inactiveClassName="py-1 text-secondary-text hover:text-on-surface"
          />
        </nav>

        <div className="flex items-center gap-gutter-sm">
          {user ? (
            /* Logged-in: avatar dropdown (gap G2) */
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Open account menu"
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-surface-container"
                >
                  <Avatar className="size-9 border border-outline">
                    <AvatarImage src={user.image || undefined} alt={user.name} />
                    <AvatarFallback className="bg-primary-container text-on-primary-container">
                      {user.name?.charAt(0)?.toUpperCase() || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden font-label text-label-lg text-on-surface sm:block">
                    {user.name}
                  </span>
                  <MaterialIcon name="arrow_drop_down" className="text-xl text-secondary-text" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 rounded-lg">
                <DropdownMenuLabel className="font-body text-label-md text-secondary-text">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard" className="cursor-pointer">
                    <MaterialIcon name="dashboard" className="text-xl" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile" className="cursor-pointer">
                    <MaterialIcon name="person" className="text-xl" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={handleSignOut}
                  className="text-danger focus:text-danger"
                >
                  <MaterialIcon name="logout" className="text-xl" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            /* Logged out: exact export markup */
            <>
              <Link
                href="/register"
                className="hidden items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary shadow-sm transition-opacity duration-state-change ease-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:inline-flex"
              >
                Join as Donor
              </Link>
              <button
                type="button"
                aria-label="Open navigation menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-outline bg-surface text-on-surface hover:bg-surface-container lg:hidden"
              >
                <MaterialIcon name={menuOpen ? "close" : "menu"} />
              </button>
            </>
          )}

          {/* Logged-in users get a hamburger too (mobile drawer below) */}
          {user && (
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-outline bg-surface text-on-surface hover:bg-surface-container lg:hidden"
            >
              <MaterialIcon name={menuOpen ? "close" : "menu"} />
            </button>
          )}
        </div>
      </div>

      {/* Mobile nav drawer */}
      {menuOpen && (
        <div className="flex flex-col gap-gutter-sm border-t border-outline bg-surface px-gutter-md py-gutter-md lg:hidden">
          <NavLinkGroup
            links={links}
            onClick={() => setMenuOpen(false)}
            itemClassName="py-2 font-label text-label-lg"
            activeClassName="text-primary"
            inactiveClassName="text-on-surface"
          />
          {user && (
            <>
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="py-2 font-label text-label-lg text-on-surface"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  handleSignOut();
                }}
                className="py-2 text-left font-label text-label-lg text-danger"
              >
                Logout
              </button>
            </>
          )}
          {!user && (
            <Link
              href="/register"
              onClick={() => setMenuOpen(false)}
              className="mt-1 inline-flex items-center justify-center rounded-lg bg-primary px-gutter-lg py-2.5 font-label text-label-lg text-on-primary"
            >
              Join as Donor
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
