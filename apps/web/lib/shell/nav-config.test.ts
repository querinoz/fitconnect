import { describe, expect, it } from "vitest";
import { getShellNavItems, routeOwnsScreenHeader } from "./nav-config";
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
