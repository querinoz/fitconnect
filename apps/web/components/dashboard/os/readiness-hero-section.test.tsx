import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { en } from "@/lib/i18n/locales/en";
import { ReadinessHeroSection } from "./readiness-hero-section";

vi.mock("@/lib/i18n-provider", async () => {
  const actual = await vi.importActual<typeof import("@/lib/i18n-provider")>("@/lib/i18n-provider");
  return { ...actual, useLocale: () => en };
});

vi.mock("next/link", () => ({
  default({ children, href, ...rest }: { children: React.ReactNode; href: string } & Record<string, unknown>) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
}));

describe("ReadinessHeroSection", () => {
  it("keeps missing biometrics inside the tiles and does not invent a PR streak", () => {
    render(
      <ReadinessHeroSection
        name="Inês M."
        greeting="Madrugada"
        readiness={null}
        hrv={null}
        baselineHrv={null}
        sleepHours={null}
        sports={["strength"]}
        coachName="Tomás"
        streakWeeks={5}
        metricsReady={false}
        todayPlan={{ day: "Wed", title: "Threshold intervals", detail: "4×8 min" }}
      />
    );

    expect(screen.getAllByText("NOT_CONNECTED").length).toBeGreaterThanOrEqual(3);
    expect(screen.queryByText(/5 semanas|5 weeks/i)).not.toBeInTheDocument();
    expect(screen.getByText("Threshold intervals")).toBeInTheDocument();
  });
});
