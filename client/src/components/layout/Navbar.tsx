import { useEffect, useState } from "react";
import { Bookmark, Heart, Menu, X } from "lucide-react";
import { Link, useLocation } from "wouter";
import { BrandLockup } from "@/components/brand/Brand";
import type { View } from "@/components/layout/navigation";
import { ProfileMenu } from "@/components/layout/ProfileMenu";
import { NavbarSearch } from "@/components/layout/NavbarSearch";
import { NotificationsBell } from "@/components/layout/NotificationsBell";
import { savedListIds, subscribeList } from "@/services/lists";

interface NavbarProps {
  view?: View | "vyteenda";
}

/**
 * Public navigation, as real destinations.
 *
 * These were buttons that only changed local catalogue state, so the document
 * had one URL (`/`) no matter how many shelves a visitor opened. Each label now
 * points at a route that renders the same view, which is what makes those pages
 * linkable and crawlable.
 */
const NAV_LINKS: { id: View; label: string; href: string }[] = [
  { id: "home", label: "Home", href: "/" },
  { id: "movies", label: "Explore", href: "/movies" },
  { id: "trending", label: "Trending", href: "/trending" },
  { id: "tv", label: "Shows", href: "/tv" },
  { id: "genres", label: "Genres", href: "/genres" },
  { id: "collections", label: "Collections", href: "/collections" },
];

/**
 * "My List" is a route (`/my-list`), not one of the single-page `View` modes,
 * so it needs a real link rather than a NAV_LINKS entry -- routing it through
 * `onNavigate` would have landed on `/?view=my-list` and rendered nothing.
 *
 * It was previously reachable only from a share-invite or a shared-list page,
 * which is why a saved list looked like it had vanished.
 */
function MyListLink({ className }: { className: string }) {
  const [location] = useLocation();
  const [count, setCount] = useState(0);

  useEffect(() => {
    const refresh = () => setCount(savedListIds().length);
    refresh();
    return subscribeList(refresh);
  }, []);

  const active = location === "/my-list";
  return (
    <Link
      href="/my-list"
      className={`inline-flex items-center gap-1.5 transition ${className} ${
        active ? "sv-nav-active text-white" : "text-white/60 hover:text-white"
      }`}
      aria-current={active ? "page" : undefined}
    >
      <Bookmark className="h-4 w-4" />
      My List
      {count > 0 ? (
        <span className="rounded-full bg-white/15 px-1.5 text-[11px] font-semibold tabular-nums text-white/80">
          {count}
        </span>
      ) : null}
    </Link>
  );
}

/**
 * Vyteenda is a route like My List, not a single-page view, so it uses the same
 * real-link treatment: `onNavigate` would have produced `/?view=vyteenda` and
 * rendered nothing. Placed next to My List because the deck's whole output is
 * "matches land in My List".
 */
function VyteendaLink({ className }: { className: string }) {
  const [location] = useLocation();
  const active = location === "/vyteenda";
  return (
    <Link
      href="/vyteenda"
      className={`inline-flex items-center gap-1.5 transition ${className} ${
        active ? "sv-nav-active text-white" : "text-white/60 hover:text-white"
      }`}
      aria-current={active ? "page" : undefined}
    >
      <Heart className="h-4 w-4" />
      Vyteenda
    </Link>
  );
}

/**
 * Netflix-style sticky top navigation: transparent over the hero, turning
 * translucent dark once the page scrolls. Four core destinations, a global
 * command-palette search trigger (⌘K / "/"), and the profile entry.
 */
export function Navbar({ view }: NavbarProps) {
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "sv-chrome border-b shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
          : "border-b border-transparent bg-gradient-to-b from-black/70 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1480px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => window.scrollTo({ top: 0 })}
          className="shrink-0 rounded-md text-white"
          aria-label="Stream Vy home"
        >
          <BrandLockup size="md" />
        </Link>

        {/* Core navigation (desktop) */}
        <nav className="ml-2 hidden items-center gap-5 lg:flex">
          {NAV_LINKS.map(link => {
            const active = view === link.id;
            return (
              <Link
                key={link.id}
                href={link.href}
                onClick={() => {
                  setMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: "auto" });
                }}
                aria-current={active ? "page" : undefined}
                className={`text-sm font-medium transition ${
                  active ? "sv-nav-active text-white" : "text-white/60 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <VyteendaLink className="text-sm font-medium" />
          <MyListLink className="text-sm font-medium" />
        </nav>

        <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-2.5">
          {/*
            A real input, not a button that opens one. It used to be two
            separate controls -- a wide pill on desktop and an icon on mobile --
            both of which dispatched an event to a full-screen command palette
            behind an opaque backdrop. One inline field covers every viewport, and
            its results drop down underneath instead of taking over the page.
          */}
          <div className="min-w-0 flex-1 sm:flex-none">
            <NavbarSearch />
          </div>

          <div className="hidden shrink-0 sm:block">
            <NotificationsBell />
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen(open => !open)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 text-white/70 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
          <div className="hidden shrink-0 sm:block">
            <ProfileMenu />
          </div>
        </div>
      </div>

      {/* Mobile menu panel */}
      {menuOpen && (
        <div className="sv-chrome border-t lg:hidden">
          {/* Mobile view (<sm): Notification & profile thingy under the menu, no search bar */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:hidden">
            <div className="flex items-center gap-3">
              <ProfileMenu />
            </div>
            <div className="flex items-center gap-2">
              <NotificationsBell />
            </div>
          </div>
          <nav className="grid grid-cols-2 gap-x-4 gap-y-3 px-4 py-4 sm:grid-cols-3">
            {NAV_LINKS.map(link => (
              <Link
                key={link.id}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                aria-current={view === link.id ? "page" : undefined}
                className={`text-sm font-medium transition ${
                  view === link.id
                    ? "sv-nav-active text-white"
                    : "text-white/60 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <VyteendaLink className="text-sm font-medium" />
            <MyListLink className="text-sm font-medium" />
          </nav>
        </div>
      )}
    </header>
  );
}
