import {
  Bell,
  Calendar,
  Home,
  Map as MapIcon,
  Trophy,
  UserRound,
  UsersRound,
  type LucideIcon
} from "lucide-react";
import type { UserRole } from "@/lib/auth";
import type { Dict } from "@/lib/i18n";

export type ShellNavItem = { href: string; label: string; icon: LucideIcon };

export function getShellNavItems(
  role: UserRole,
  nav: Dict["mobileApp"]["nav"]
): ShellNavItem[] {
  if (role === "coach") {
    return [
      { href: "/coach/dashboard", label: nav.today, icon: Home },
      { href: "/coach/sessions", label: nav.sessions, icon: Calendar },
      { href: "/coach/roster", label: nav.roster, icon: UsersRound },
      { href: "/coach/inbox", label: nav.inbox, icon: Bell },
      { href: "/coach/profile", label: nav.profile, icon: UserRound }
    ];
  }

  // Canva Zenith reference: Feed · Map · [TRAIN FAB] · Ascend · Profile
  return [
    { href: "/feed", label: nav.feed, icon: Home },
    { href: "/map", label: nav.map ?? "Map", icon: MapIcon },
    { href: "/dashboard", label: nav.ascend, icon: Trophy },
    { href: "/profile", label: nav.profile, icon: UserRound }
  ];
}

/**
 * Zenith core screens render their own Canva header (FEED · search capsule · TRAIN ·
 * ASCEND INTELLIGENCE). The global mobile brand header must not stack on top of them.
 */
export const ZENITH_SCREEN_ROUTES = ["/feed", "/map", "/train", "/dashboard", "/ascend"] as const;

export function routeOwnsScreenHeader(pathname: string): boolean {
  return ZENITH_SCREEN_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function resolveActiveNavItem(pathname: string, items: ShellNavItem[]) {
  const matches = items.filter(
    (item) =>
      pathname === item.href ||
      (item.href !== "/" && (pathname.startsWith(`${item.href}/`) || pathname === item.href))
  );
  matches.sort((a, b) => b.href.length - a.href.length);
  return matches[0] ?? null;
}

export function shellGreeting(os: Dict["dashboard"]["os"], h = new Date().getHours()) {
  if (h < 5) return os.greetingLateNight.replace(" 👋", "");
  if (h < 12) return os.greetingMorning.replace(" 👋", "");
  if (h < 18) return os.greetingAfternoon.replace(" 👋", "");
  return os.greetingEvening.replace(" 👋", "");
}
