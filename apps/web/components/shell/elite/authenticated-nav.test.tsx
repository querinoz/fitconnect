import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { athleteIaHrefs } from "@/lib/shell/authenticated-ia";
import { usePersonaStore } from "@/lib/persona/store";
import { AuthenticatedSideRail } from "./authenticated-side-rail";
import { MobileMaisSheet } from "./mobile-mais-sheet";

vi.mock("next/link", () => ({
  default({
    children,
    href,
    ...rest
  }: {
    children: React.ReactNode;
    href: string;
  } & Record<string, unknown>) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard"
}));

vi.mock("@/components/brand/brand-lockup", () => ({
  BrandLockup: ({ href }: { href?: string }) => <a href={href}>FitConnect</a>
}));

vi.mock("@/components/brand/brand-logo", () => ({
  BrandLogo: () => <span data-testid="brand-logo">Logo</span>
}));

describe("authenticated athlete navigation", () => {
  beforeEach(() => {
    usePersonaStore.setState({ isOpen: false });
  });

  it("renders the proposed sidebar links without adding a dock tab", () => {
    render(<AuthenticatedSideRail role="athlete" roleHome="/feed" />);
    const rail = screen.getByTestId("athlete-side-rail");
    expect(rail.className).toContain("lg:flex");
    expect(rail.className).toContain("hidden");
    expect(rail).toHaveAttribute("data-glass", "1");
    expect(rail.className).toContain("eos-side-rail--curved");
    expect(rail.className).not.toContain("rounded-");
    const plate = rail.querySelector("[data-testid=athlete-side-rail-silhouette]");
    expect(plate).not.toBeNull();
    expect(plate?.getAttribute("style") ?? "").toMatch(/clip-path\s*:/i);
    const outline = rail.querySelector("[data-testid=athlete-side-rail-outline]");
    expect(outline?.tagName.toLowerCase()).toBe("svg");
    const outlinePath = outline?.querySelector("path")?.getAttribute("d") ?? "";
    expect(outlinePath).toMatch(/\bC\s/);
    // Deeper mid-waist pinch (ref 2 silhouette) — not a near-rectangular clip.
    expect(outlinePath).toContain("0.24 0.5");
    expect(outlinePath).toContain("0.76 0.5");
    for (const href of athleteIaHrefs("pt")) {
      expect(rail.querySelector(`a[href="${href}"]`)).not.toBeNull();
    }
    expect(rail.querySelector('[data-testid="athlete-ia-persona"]')).not.toBeNull();
    expect(screen.queryByTestId("zenith-train-fab")).not.toBeInTheDocument();
  });

  it("hides Coach and Admin items from an athlete session and Admin items from a coach session", () => {
    const privileged = [
      "/coach/dashboard",
      "/coach/sessions",
      "/coach/roster",
      "/coach/inbox",
      "/coach/earnings",
      "/coach/profile",
      "/admin",
      "/admin/coach-verification",
      "/admin/athletes",
      "/admin/payments",
      "/admin/analytics"
    ];

    const { unmount } = render(<AuthenticatedSideRail role="athlete" roleHome="/feed" />);
    const athleteRail = screen.getByTestId("athlete-side-rail");
    expect(athleteRail.querySelector('section[aria-label="Coach"]')).toBeNull();
    expect(athleteRail.querySelector('section[aria-label="Admin"]')).toBeNull();
    for (const href of privileged) {
      expect(athleteRail.querySelector(`a[href="${href}"]`)).toBeNull();
    }
    unmount();

    render(<AuthenticatedSideRail role="coach" roleHome="/coach/dashboard" />);
    const coachRail = screen.getByTestId("athlete-side-rail");
    expect(coachRail.querySelector('section[aria-label="Coach"]')).not.toBeNull();
    expect(coachRail.querySelector('section[aria-label="Admin"]')).toBeNull();
    expect(coachRail.querySelector('a[href="/coach/dashboard"]')).not.toBeNull();
    for (const href of privileged.filter((item) => item === "/admin" || item.startsWith("/admin/"))) {
      expect(coachRail.querySelector(`a[href="${href}"]`)).toBeNull();
    }
  });

  it("opens the Mais sheet onto the same destinations and Persona", async () => {
    const user = userEvent.setup();
    render(<MobileMaisSheet role="athlete" />);
    expect(screen.queryByTestId("athlete-mais-sheet")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("athlete-mais-trigger"));
    const sheet = screen.getByTestId("athlete-mais-sheet");
    expect(sheet).toBeInTheDocument();
    for (const href of athleteIaHrefs("pt")) {
      expect(sheet.querySelector(`a[href="${href}"]`)).not.toBeNull();
    }

    await user.click(sheet.querySelector('[data-testid="athlete-ia-persona"]')!);
    expect(usePersonaStore.getState().isOpen).toBe(true);
  });

  it("coach full menu keeps Persona reachable (decision 30 removed the floating button)", async () => {
    const user = userEvent.setup();
    render(<MobileMaisSheet role="coach" />);
    await user.click(screen.getByTestId("athlete-mais-trigger"));
    const sheet = screen.getByTestId("athlete-mais-sheet");
    await user.click(sheet.querySelector('[data-testid="athlete-ia-persona"]')!);
    expect(usePersonaStore.getState().isOpen).toBe(true);
  });
});
