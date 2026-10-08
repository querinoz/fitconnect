import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ORB_LONG_PRESS_MS, ZenithBottomBar } from "./zenith-bottom-bar";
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

  it("orb: tap opens the Persona, long press opens the radial without also opening the Persona", () => {
    vi.useFakeTimers();
    const onOrb = vi.fn();
    const onOrbLongPress = vi.fn();
    render(
      <ZenithBottomBar active="/feed" labels={zenithBarLabels("pt")} onOrb={onOrb} onOrbLongPress={onOrbLongPress} onMore={() => {}} />
    );
    const orb = screen.getByTestId("zenith-orb-button");
    fireEvent.click(orb);
    expect(onOrb).toHaveBeenCalledTimes(1);
    fireEvent.pointerDown(orb);
    act(() => {
      vi.advanceTimersByTime(ORB_LONG_PRESS_MS);
    });
    fireEvent.pointerUp(orb);
    fireEvent.click(orb);
    expect(onOrbLongPress).toHaveBeenCalledTimes(1);
    expect(onOrb).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(orb, { key: "F10", shiftKey: true });
    expect(onOrbLongPress).toHaveBeenCalledTimes(2);
    expect(orb).toHaveAccessibleDescription("Mantém premido para abrir os atalhos");
    vi.useRealTimers();
  });
});
