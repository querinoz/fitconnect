import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/auth-gate", () => ({
  AuthGate: ({ children }: { children: React.ReactNode }) => <>{children}</>
}));

vi.mock("@/components/map/sports-intelligence-map", () => ({
  SportsIntelligenceMap: () => <div data-testid="map-stub" />
}));

import MapPage from "@/app/(app)/map/page";

describe("Map page stage", () => {
  it("is a wide glass stage with rim chrome, not a phone inset card", () => {
    render(<MapPage />);
    const stage = screen.getByTestId("zenith-map-stage");
    expect(stage.className).toContain("zenith-map-stage");
    expect(stage.getAttribute("data-glass")).toBe("1");
    expect(screen.getByTestId("zenith-map-stage-chrome")).toBeInTheDocument();
  });
});
