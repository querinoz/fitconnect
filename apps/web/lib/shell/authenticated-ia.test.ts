import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { en } from "@/lib/i18n/locales/en";
import {
  FEED_NOTIFICATIONS_HREF,
  MENU_ROUTE_EXCLUSIONS,
  allMenuHrefs,
  athleteIaHrefs,
  getAuthenticatedNavGroups,
  isAthleteIaHrefActive,
  menuPathname
} from "./authenticated-ia";
import { getShellNavItems } from "./nav-config";
import { readFileSync } from "node:fs";

function pageFiles(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith("@")) continue;
      found.push(...pageFiles(full));
    } else if (entry.name === "page.tsx") {
      found.push(full);
    }
  }
  return found;
}

/** URL path for a `page.tsx`, dropping route groups such as `(app)`. */
function routeForPage(appDir: string, file: string): string {
  const rel = path.relative(appDir, file).split(path.sep).join("/");
  const withoutPage = rel === "page.tsx" ? "" : rel.replace(/\/page\.tsx$/, "");
  const parts = withoutPage
    .split("/")
    .filter((part) => part && !(part.startsWith("(") && part.endsWith(")")));
  return parts.length ? `/${parts.join("/")}` : "/";
}

describe("authenticated menu covers the route tree", () => {
  const appDir = path.resolve(process.cwd(), "app");
  const pages = pageFiles(appDir).map((file) => routeForPage(appDir, file));
  const excluded = new Map(MENU_ROUTE_EXCLUSIONS.map((entry) => [entry.route, entry.reason]));
  const menuPaths = new Set(allMenuHrefs().map(menuPathname));

  it("fails when an authenticated page has no menu entry", () => {
    const missing = pages.filter((route) => !excluded.has(route) && !menuPaths.has(route));
    expect(missing).toEqual([]);
  });

  it("keeps exclusions explicit, commented, and tied to a real page", () => {
    for (const entry of MENU_ROUTE_EXCLUSIONS) {
      expect(entry.reason.trim().length).toBeGreaterThan(12);
      expect(pages).toContain(entry.route);
    }
  });

  it("serves /settings (was 404) by redirecting to a settings page that is in the menu", () => {
    expect(pages).toContain("/settings");
    const src = readFileSync(path.join(appDir, "(app)", "settings", "page.tsx"), "utf8");
    const target = /redirect\("([^"]+)"\)/.exec(src)?.[1];
    expect(target).toBe("/settings/appearance");
    expect(menuPaths.has(target!)).toBe(true);
  });

  it("points every menu href at a real page", () => {
    for (const href of allMenuHrefs()) {
      expect(pages).toContain(menuPathname(href));
    }
  });

  it("shows each role only the features that role can open", () => {
    const athlete = athleteIaHrefs("pt", "athlete");
    expect(athlete).toEqual(
      expect.arrayContaining([
        "/dashboard",
        "/train",
        "/train?sport=martial_arts",
        "/feed",
        "/map",
        "/nutrition",
        "/nutrition/meals",
        "/nutrition/grocery",
        "/nutrition/recipes",
        "/profile#sport-identity",
        "/recovery",
        "/martial-arts",
        "/achievements",
        "/my-coach",
        "/programs",
        "/community",
        "/inbox",
        "/notifications",
        "/settings/wearables",
        "/settings/appearance",
        "/settings/privacy",
        "/profile"
      ])
    );
    expect(athlete).not.toContain("/coach/dashboard");
    expect(athlete).not.toContain("/admin");

    const coach = athleteIaHrefs("pt", "coach");
    expect(coach).toEqual(
      expect.arrayContaining([
        "/coach/dashboard",
        "/coach/sessions",
        "/coach/roster",
        "/coach/inbox",
        "/coach/earnings",
        "/coach/profile",
        "/martial-arts",
        "/settings/privacy",
        "/settings/wearables"
      ])
    );
    expect(coach).not.toContain("/nutrition");
    expect(coach).not.toContain("/dashboard");
    expect(coach.filter((href) => href === "/admin" || href.startsWith("/admin/"))).toEqual([]);
    expect(
      athlete.filter((href) => href.startsWith("/coach/") || href === "/admin" || href.startsWith("/admin/"))
    ).toEqual([]);
    const athleteGroups = getAuthenticatedNavGroups("en", "athlete").map((group) => group.id);
    expect(athleteGroups).not.toContain("coach");
    expect(athleteGroups).not.toContain("admin");
    expect(getAuthenticatedNavGroups("en", "coach").map((group) => group.id)).not.toContain("admin");

    expect(athleteIaHrefs("pt", "admin")).toEqual(expect.arrayContaining(["/admin/payments", "/dashboard"]));
    expect(
      getAuthenticatedNavGroups("pt", "athlete")
        .flatMap((group) => group.items)
        .some((item) => item.action === "open-persona")
    ).toBe(true);
  });

  it("keeps the four-item dock contract intact", () => {
    const dock = getShellNavItems("athlete", en.mobileApp.nav);
    expect(dock.map((item) => item.href)).toEqual(["/feed", "/map", "/dashboard", "/profile"]);
    expect(dock).toHaveLength(4);
    expect(dock.some((item) => item.href === "/community")).toBe(false);
  });

  it("points the feed bell at the notifications page", () => {
    expect(FEED_NOTIFICATIONS_HREF).toBe("/notifications");
    const feedPage = path.resolve(process.cwd(), "app/(app)/feed/page.tsx");
    const source = readFileSync(feedPage, "utf8");
    expect(source).toContain(`href="${FEED_NOTIFICATIONS_HREF}"`);
    expect(pages).toContain("/notifications");
  });

  it("matches a destination without swallowing a longer sibling path", () => {
    expect(isAthleteIaHrefActive("/nutrition/meals", "/nutrition/meals")).toBe(true);
    expect(isAthleteIaHrefActive("/nutrition/meals", "/nutrition")).toBe(true);
    expect(isAthleteIaHrefActive("/train", "/train?sport=martial_arts")).toBe(false);
    expect(isAthleteIaHrefActive("/profile", "/profile#sport-identity")).toBe(false);
    expect(isAthleteIaHrefActive("/trainer", "/train")).toBe(false);
  });
});
