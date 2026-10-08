import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StitchProfileScreen } from "./stitch-screens";
import { pt } from "@/lib/i18n/locales/pt";
import { en } from "@/lib/i18n/locales/en";

vi.mock("@/components/mobile/profile-settings-panel", () => ({ ProfileSettingsPanel: () => null }));

const SAMPLE_ROLES = [pt.mobileApp.profile.athleteRole, en.mobileApp.profile.athleteRole, "Lisboa", "Lisbon"];

describe("StitchProfileScreen identity line", () => {
  it("shows an empty state, not a sample sport/city, when the user has none", () => {
    render(<StitchProfileScreen name="Ana" streakDays={0} readinessScore={null} showSettings={false} />);
    const line = screen.getByTestId("profile_identity");
    expect(line).toHaveAttribute("data-empty", "true");
    for (const sample of SAMPLE_ROLES) expect(line.textContent ?? "").not.toContain(sample);
    expect(screen.queryByText("NOT_CONNECTED")).not.toBeInTheDocument();
  });

  it("shows the real sport/city when present", () => {
    render(
      <StitchProfileScreen
        name="Ana"
        streakDays={0}
        readinessScore={null}
        showSettings={false}
        identityLine="Corrida · Porto"
      />
    );
    const line = screen.getByTestId("profile_identity");
    expect(line).toHaveAttribute("data-empty", "false");
    expect(line).toHaveTextContent("Corrida · Porto");
  });
});
