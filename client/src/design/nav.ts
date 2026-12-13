import type { IconName } from "./Icon";

export type NavItem = {
  label: string;
  href: string;
  icon: IconName;
};

/** The 7 desktop header destinations, in handoff order. */
export const HEADER_NAV: NavItem[] = [
  { label: "Home", href: "/", icon: "NAV:Home" },
  { label: "Explore", href: "/explore", icon: "NAV:Explore" },
  { label: "Trending", href: "/trending", icon: "NAV:Trending" },
  { label: "Shows", href: "/shows", icon: "NAV:Shows" },
  { label: "Vyteenda", href: "/vyteenda", icon: "NAV:Vyteenda" },
  { label: "My List", href: "/list", icon: "NAV:My List" },
  { label: "Downloads", href: "/downloads", icon: "NAV:Downloads" },
];

/** The 5 phone bottom-tab destinations, in handoff order. */
export const TAB_NAV: { label: string; href: string; icon: IconName }[] = [
  { label: "Home", href: "/", icon: "NAV:Home" },
  { label: "Explore", href: "/explore", icon: "SEARCH" },
  { label: "Vyteenda", href: "/vyteenda", icon: "NAV:Vyteenda" },
  { label: "Downloads", href: "/downloads", icon: "NAV:Downloads" },
  { label: "Profile", href: "/profile", icon: "USER" },
];

/** Active if the current path is `href`, or sits under it (except "/"). */
export function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
