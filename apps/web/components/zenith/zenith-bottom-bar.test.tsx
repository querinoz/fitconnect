import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ZenithBottomBar } from "./zenith-bottom-bar";
import { ZENITH_BAR_LABELS, zenithBarLabels } from "./bar-labels";

function hrefs() {
  return Array.from(document.querySelectorAll("a")).map((a) => a.getAttribute("href"));
}

describe("ZenithBottomBar v3 (owner decision 30)", () => {
  it("athlete: Feed, Mapa, TRAIN (centre), Ascend, Perfil; no Mais, no orb", () => {
    render(<ZenithBottomBar active="/map" labels={zenithBarLabels("pt")} />);
    expect(hrefs()).toEqual(["/feed", "/map", "/train", "/ascend", "/profile"]);
    expect(screen.getByRole("link", { name: "Mapa" })).toHaveAttribute("aria-current", "page");
    const train = screen.getByTestId("zenith-bar-primary");
    expect(train).toHaveAttribute("href", "/train");
    expect(train).toHaveAccessibleName(ZENITH_BAR_LABELS.pt.trainA11y);
    expect(train).toHaveTextContent("TRAIN");
    expect(screen.queryByTestId("athlete-mais-trigger")).toBeNull();
    expect(screen.queryByTestId("zenith-orb-button")).toBeNull();
    expect(screen.getByTestId("zenith-bottom-bar")).toHaveAttribute("data-zenith-nav", "bar-v3");
  });

  it("coach: Painel, Plantel, Sessões (centre), Mensagens, Perfil", () => {
    render(<ZenithBottomBar active="/coach/roster" labels={zenithBarLabels("pt")} variant="coach" />);
    expect(hrefs()).toEqual(["/coach/dashboard", "/coach/roster", "/coach/sessions", "/coach/inbox", "/coach/profile"]);
    expect(screen.getByRole("link", { name: "Plantel" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("zenith-bar-primary")).toHaveAttribute("href", "/coach/sessions");
  });

  it("has every bar label in all six languages", () => {
    for (const labels of Object.values(ZENITH_BAR_LABELS)) {
      for (const value of Object.values(labels)) expect(value.trim().length).toBeGreaterThan(0);
    }
  });
});
