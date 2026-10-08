import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PERSONA_BUTTON_SIZE, PERSONA_LONG_PRESS_MS, ZenithPersonaButton, personaHiddenOn } from "./zenith-persona-button";

describe("ZenithPersonaButton (owner decision 28)", () => {
  it("is a small 48px orb with the Persona face", () => {
    render(<ZenithPersonaButton label="Persona: abrir atalhos" onPress={() => {}} face="maya" />);
    expect(PERSONA_BUTTON_SIZE).toBeGreaterThanOrEqual(44);
    expect(PERSONA_BUTTON_SIZE).toBeLessThanOrEqual(48);
    expect(screen.getByTestId("zenith-orb")).toHaveStyle({ width: "48px", height: "48px" });
    expect(screen.getByTestId("zenith-orb-face")).toHaveAttribute("src", "/persona/maya.svg");
  });

  it("tap = onPress; long press / Shift+F10 = onLongPress without also pressing", () => {
    vi.useFakeTimers();
    const onPress = vi.fn();
    const onLongPress = vi.fn();
    render(
      <ZenithPersonaButton label="Persona" hint="Mantém premido para conversar com a Persona" onPress={onPress} onLongPress={onLongPress} />
    );
    const btn = screen.getByTestId("zenith-orb-button");
    fireEvent.click(btn);
    expect(onPress).toHaveBeenCalledTimes(1);
    fireEvent.pointerDown(btn);
    act(() => {
      vi.advanceTimersByTime(PERSONA_LONG_PRESS_MS);
    });
    fireEvent.pointerUp(btn);
    fireEvent.click(btn);
    expect(onLongPress).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(btn, { key: "F10", shiftKey: true });
    expect(onLongPress).toHaveBeenCalledTimes(2);
    expect(btn).toHaveAccessibleDescription("Mantém premido para conversar com a Persona");
    vi.useRealTimers();
  });

  it("hides where it would cover a primary CTA (map, train)", () => {
    expect(personaHiddenOn("/map")).toBe(true);
    expect(personaHiddenOn("/train")).toBe(true);
    expect(personaHiddenOn("/train/plan")).toBe(true);
    expect(personaHiddenOn("/feed")).toBe(false);
    expect(personaHiddenOn("/trainers")).toBe(false);
  });
});
