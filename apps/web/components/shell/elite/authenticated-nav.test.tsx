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
    for (const href of athleteIaHrefs("pt")) {
      expect(rail.querySelector(`a[href="${href}"]`)).not.toBeNull();
    }
    expect(rail.querySelector('[data-testid="athlete-ia-persona"]')).not.toBeNull();
    expect(screen.queryByTestId("zenith-train-fab")).not.toBeInTheDocument();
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
});
