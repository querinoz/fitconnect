import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ZenithBottomBar } from "./zenith-bottom-bar";
import { ZENITH_BAR_LABELS, zenithBarLabels } from "./bar-labels";

function hrefs() {
  return Array.from(document.querySelectorAll("a")).map((a) => a.getAttribute("href"));
}

describe("ZenithBottomBar v2 (owner decision 28)", () => {
  it("athlete: Feed, Treino, Mapa, Perfil, Mais and no centre orb", () => {
    render(<ZenithBottomBar active="/map" labels={zenithBarLabels("pt")} onMore={() => {}} />);
    expect(hrefs()).toEqual(["/feed", "/train", "/map", "/profile"]);
    expect(screen.getByRole("link", { name: "Mapa" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("athlete-mais-trigger")).toHaveTextContent("Mais");
    expect(screen.queryByTestId("zenith-orb-button")).toBeNull();
    expect(screen.queryByTestId("zenith-orb")).toBeNull();
    expect(screen.getByTestId("zenith-bottom-bar")).toHaveAttribute("data-zenith-nav", "bar-v2");
  });

  it("coach: Painel, Plantel, Sessões, Perfil, Mais in the same glass bar", () => {
    render(<ZenithBottomBar active="/coach/roster" labels={zenithBarLabels("pt")} onMore={() => {}} variant="coach" />);
    expect(hrefs()).toEqual(["/coach/dashboard", "/coach/roster", "/coach/sessions", "/coach/profile"]);
    expect(screen.getByRole("link", { name: "Plantel" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("zenith-bottom-bar")).toHaveAttribute("data-variant", "coach");
  });

  it("has every bar label in all six languages", () => {
    for (const labels of Object.values(ZENITH_BAR_LABELS)) {
      for (const value of Object.values(labels)) expect(value.trim().length).toBeGreaterThan(0);
    }
  });
});
