import { describe, expect, it } from "vitest";
import { Home, Map as MapIcon, Trophy, UserRound } from "lucide-react";
import { getShellNavItems, resolveActiveNavItem, routeOwnsScreenHeader, type ShellNavItem } from "./nav-config";
import { en } from "@/lib/i18n/locales/en";

describe("athlete shell IA", () => {
  it("matches Canva Zenith dock: Feed · Map · Ascend · Profile", () => {
    const items = getShellNavItems("athlete", en.mobileApp.nav);
    expect(items.map((item) => item.href)).toEqual([
      "/feed",
      "/map",
      "/dashboard",
      "/profile"
    ]);
    expect(items.map((item) => item.label)).toEqual([
      "Feed",
      "Map",
      "Ascend",
      "Profile"
    ]);
    expect(items.some((item) => item.href === "/sessions")).toBe(false);
    expect(items.some((item) => item.href === "/train")).toBe(false);
    expect(items.some((item) => item.href === "/achievements")).toBe(false);
    expect(items.length).toBe(4);
  });
});

describe("Zenith screen headers", () => {
  it("core screens own their header; other routes keep the global mobile chrome", () => {
    for (const path of ["/feed", "/map", "/train", "/dashboard", "/map/spot/abc"]) {
      expect(routeOwnsScreenHeader(path)).toBe(true);
    }
    for (const path of ["/profile", "/settings", "/nutrition", "/feedback"]) {
      expect(routeOwnsScreenHeader(path)).toBe(false);
    }
  });
});

const destinations: ShellNavItem[] = [
  { href: "/feed", label: "Feed", icon: Home },
  { href: "/map", label: "Mapa", icon: MapIcon },
  { href: "/dashboard", label: "Ascend", icon: Trophy },
  { href: "/profile", label: "Perfil", icon: UserRound }
];

describe("resolveActiveNavItem", () => {
  it("does not label an unmatched route as the first destination", () => {
    expect(resolveActiveNavItem("/train", destinations)).toBeNull();
    expect(resolveActiveNavItem("/feedback", destinations)).toBeNull();
  });

  it("picks the longest matching destination", () => {
    expect(resolveActiveNavItem("/map/spots", destinations)?.href).toBe("/map");
    expect(resolveActiveNavItem("/feed", destinations)?.label).toBe("Feed");
  });
});
