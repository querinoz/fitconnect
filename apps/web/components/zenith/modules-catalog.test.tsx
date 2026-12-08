import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MODULE_CATEGORIES, ModulesCatalog, ZENITH_MODULES } from "./modules-catalog";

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
  },
}));

vi.mock("@/lib/persona/store", () => ({
  usePersonaStore: (sel: (s: { setOpen: (v: boolean) => void }) => unknown) =>
    sel({ setOpen: vi.fn() }),
}));

describe("Modules catalog", () => {
  it("lists every FitConnect domain with filters, selection, and contextual open", async () => {
    const user = userEvent.setup();
    render(<ModulesCatalog />);

    expect(screen.getByTestId("zenith-modules-catalog")).toBeInTheDocument();
    expect(screen.getByTestId("zenith-modules-grid").querySelectorAll("li")).toHaveLength(
      ZENITH_MODULES.length
    );

    expect(ZENITH_MODULES.length).toBeGreaterThanOrEqual(12);
    const domains = ZENITH_MODULES.map((m) => m.domain);
    expect(new Set(domains).size).toBeGreaterThanOrEqual(8);
    for (const mod of ZENITH_MODULES) {
      const card = screen.getByTestId(`zenith-module-card-${mod.id}`);
      expect(card).toBeInTheDocument();
      expect(card).toHaveTextContent(mod.domain);
      expect(card).toHaveTextContent(mod.title);
    }

    expect(MODULE_CATEGORIES.map((c) => c.id)).toEqual([
      "all",
      "performance",
      "social",
      "fuel",
      "intelligence",
      "platform",
    ]);

    await user.click(screen.getByTestId("zenith-modules-filter-fuel"));
    expect(screen.getByTestId("zenith-modules-grid").querySelectorAll("li")).toHaveLength(1);
    expect(screen.getByTestId("zenith-module-card-nutrition")).toBeInTheDocument();

    await user.click(screen.getByTestId("zenith-modules-filter-all"));
    await user.click(screen.getByTestId("zenith-modules-status-empty"));
    const emptyCount = ZENITH_MODULES.filter((m) => m.status === "empty").length;
    expect(screen.getByTestId("zenith-modules-grid").querySelectorAll("li")).toHaveLength(emptyCount);
    expect(screen.getByTestId("zenith-modules-count")).toHaveTextContent(
      `Showing ${emptyCount} of ${ZENITH_MODULES.length}`
    );

    await user.click(screen.getByTestId("zenith-modules-status-all"));
    await user.click(screen.getByTestId("zenith-module-card-map"));
    expect(screen.getByTestId("zenith-module-card-map")).toHaveAttribute("data-selected", "true");
    expect(screen.getByTestId("zenith-modules-context")).toHaveTextContent(/Map/i);
    expect(screen.getByTestId("zenith-modules-open")).toHaveAttribute("href", "/map");
    expect(screen.getByTestId("zenith-modules-context")).toHaveTextContent(/Honest empty/i);
  });
});
