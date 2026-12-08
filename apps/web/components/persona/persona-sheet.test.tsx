import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { usePersonaStore } from "@/lib/persona/store";
import { PersonaSheet } from "./persona-sheet";

vi.mock("./persona-chat", () => ({ PersonaChat: () => <div>chat</div> }));
vi.mock("./persona-voice-panel", () => ({ PersonaVoicePanel: () => null }));
vi.mock("./persona-voice-settings", () => ({ PersonaVoiceSettings: () => null }));
vi.mock("./persona-memory-center", () => ({ PersonaMemoryCenter: () => null }));
vi.mock("./persona-orb", () => ({ PersonaOrb: () => <div /> }));
vi.mock("./persona-cards", () => ({
  PersonaSOSCard: () => null,
  PersonaDeviceCard: () => null
}));

describe("PersonaSheet", () => {
  it("is a desktop-width overlay and does not invent a connected device", () => {
    usePersonaStore.setState({ isOpen: true, activeTab: "devices", devices: [] });
    render(<PersonaSheet />);

    const sheet = screen.getByTestId("persona-sheet");
    expect(sheet.className).toContain("lg:max-w-3xl");
    expect(sheet.className).toContain("eos-persona-sheet");
    expect(sheet.getAttribute("data-glass")).toBe("1");
    expect(screen.getByTestId("persona-sheet-rim")).toHaveClass("eos-persona-sheet__rim");
    expect(screen.getByTestId("persona-devices-status")).toHaveTextContent(/sem dispositivos ligados/i);
  });
});
