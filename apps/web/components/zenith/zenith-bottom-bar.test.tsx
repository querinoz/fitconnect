import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ZenithBottomBar } from "./zenith-bottom-bar";
import { ZENITH_BAR_LABELS, zenithBarLabels } from "./bar-labels";

vi.mock("./zenith-orb", () => ({ ZenithOrb: () => <span data-testid="orb" /> }));

function hrefs() {
  return Array.from(document.querySelectorAll("a")).map((a) => a.getAttribute("href"));
}

describe("ZenithBottomBar", () => {
  it("athlete: Feed, Treino, orb, Perfil, Mais", () => {
    render(<ZenithBottomBar active="/feed" labels={zenithBarLabels("pt")} onOrb={() => {}} onMore={() => {}} />);
    expect(hrefs()).toEqual(["/feed", "/train", "/profile"]);
    expect(screen.getByTestId("zenith-orb-button")).toBeInTheDocument();
    expect(screen.getByTestId("athlete-mais-trigger")).toHaveTextContent("Mais");
  });

  it("coach: Painel, Plantel, orb, Perfil, Mais in the same glass bar", () => {
    render(
      <ZenithBottomBar active="/coach/roster" labels={zenithBarLabels("pt")} onOrb={() => {}} onMore={() => {}} variant="coach" />
    );
    expect(hrefs()).toEqual(["/coach/dashboard", "/coach/roster", "/coach/profile"]);
    expect(screen.getByRole("link", { name: "Plantel" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("zenith-bottom-bar")).toHaveAttribute("data-variant", "coach");
  });

  it("has every bar label in all six languages", () => {
    for (const labels of Object.values(ZENITH_BAR_LABELS)) {
      for (const value of Object.values(labels)) expect(value.trim().length).toBeGreaterThan(0);
    }
  });
});
