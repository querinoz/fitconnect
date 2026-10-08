import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ZENITH_ORB_MOTION, ZenithOrb, orbGlowPeak, orbRingColor, toZenithOrbState } from "./zenith-orb";

describe("ZenithOrb (Canva 02)", () => {
  it("uses the Canva 02 timings", () => {
    expect(ZENITH_ORB_MOTION.idleCycleMs).toBe(2400);
    expect(ZENITH_ORB_MOTION.idlePeak).toBe(1.06);
    expect(ZENITH_ORB_MOTION.thinkingOrbitMs).toBe(1800);
    expect(ZENITH_ORB_MOTION.speakingPeak).toBe(1.12);
    expect(orbGlowPeak("idle")).toBe(1.06);
    expect(orbGlowPeak("speaking")).toBe(1.12);
  });

  it("keeps the Iris ring except while listening (Telemetry)", () => {
    expect(orbRingColor("idle")).toBe("var(--eos-iris)");
    expect(orbRingColor("thinking")).toBe("var(--eos-iris)");
    expect(orbRingColor("listening")).toBe("var(--eos-telemetry)");
  });

  it("maps Persona store states onto the four orb states", () => {
    expect(toZenithOrbState("tool")).toBe("thinking");
    expect(toZenithOrbState("offline")).toBe("idle");
    expect(toZenithOrbState("sos")).toBe("idle");
    expect(toZenithOrbState("speaking")).toBe("speaking");
    expect(toZenithOrbState(undefined)).toBe("idle");
  });

  it("shows the selected Persona face inside the ring", () => {
    const { rerender } = render(<ZenithOrb face="maya" />);
    expect(screen.getByTestId("zenith-orb-face")).toHaveAttribute("src", "/persona/maya.svg");
    expect(screen.getByTestId("zenith-orb")).toHaveStyle({ width: "56px", height: "56px" });
    rerender(<ZenithOrb face="leo" state="thinking" />);
    expect(screen.getByTestId("zenith-orb-face")).toHaveAttribute("src", "/persona/leo.svg");
    expect(screen.getByTestId("zenith-orb-orbit").children).toHaveLength(3);
    rerender(<ZenithOrb state="listening" />);
    expect(screen.getByTestId("zenith-orb-wave").children).toHaveLength(9);
    expect(screen.queryByTestId("zenith-orb-orbit")).toBeNull();
  });
});
