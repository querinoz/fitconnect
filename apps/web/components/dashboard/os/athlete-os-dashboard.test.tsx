import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/lib/i18n-provider";
import { useShellStore } from "@/lib/shell/shell-store";
import { AthleteOsDashboard } from "./athlete-os-dashboard";

vi.mock("@/lib/hooks/use-in-elite-shell", () => ({
  useInEliteShell: () => true
}));

vi.mock("./readiness-hero-section", () => ({
  ReadinessHeroSection: ({ actions }: { actions?: React.ReactNode }) => <div>{actions}</div>
}));

vi.mock("./map-widget", () => ({
  MapWidget: () => <div data-testid="dashboard-map-widget" />
}));

vi.mock("./activity-feed-live", () => ({
  ActivityFeedLive: () => <div data-testid="demo-strava-activity-feed" />
}));

vi.mock("./hrv-chart-full", () => ({ HrvChartFull: () => null }));
vi.mock("./sessions-panel", () => ({ SessionsPanel: () => null }));
vi.mock("./ai-insights-panel", () => ({ AiInsightsPanel: () => null }));
vi.mock("./today-sport-nutrition-card", () => ({ TodaySportNutritionCard: () => null }));
vi.mock("./live-athlete-context-card", () => ({ LiveAthleteContextCard: () => null }));
vi.mock("./desktop-sidebar", () => ({ DesktopSidebar: () => null }));
vi.mock("@/components/dashboard/integrations-hub", () => ({
  IntegrationsHub: () => <div data-testid="integrations-hub" />
}));
vi.mock("@/components/gamification/gamification-panel", () => ({
  GamificationPanel: () => <div data-testid="gamification-panel" />
}));
vi.mock("@/components/dashboard/readiness-explain-modal", () => ({
  ReadinessCardWithExplain: () => null
}));

describe("AthleteOsDashboard shell chrome", () => {
  it("opens notifications and keeps the demo Strava feed out of the shell", () => {
    useShellStore.setState({ notificationsOpen: false });

    render(
      <LanguageProvider initialLang="en">
        <AthleteOsDashboard
          name="Ines"
          sports={["running"]}
          readiness={null}
          hrv={null}
          baselineHrv={null}
          sleepHours={null}
          sessions={[]}
          coachName="Tomas"
          athleteId="athlete-1"
          metricsReady={false}
        />
      </LanguageProvider>
    );

    fireEvent.click(screen.getByTestId("dashboard-open-notifications"));

    expect(useShellStore.getState().notificationsOpen).toBe(true);
    expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
    const tools = document.getElementById("dashboard-desktop-tools");
    const primary = document.getElementById("dashboard-primary-panel");
    expect(tools).not.toBeNull();
    expect(primary?.className).toContain("lg:col-span-7");
    expect(tools?.className).toContain("lg:col-span-5");
    expect(primary?.className).toContain("xl:col-span-8");
    expect(tools?.className).toContain("xl:col-span-4");
    expect(primary?.className).toMatch(/eos-surface-plate/);
    expect(screen.getByTestId("dashboard-recovery-slot")).toHaveTextContent(/NOT_CONNECTED/i);
    expect(screen.getByTestId("dashboard-primary-empty-trend")).toHaveTextContent(/no invented/i);
    expect(screen.getByTestId("dashboard-map-widget")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Martial Arts OS" })).toBeInTheDocument();
    expect(screen.queryByTestId("integrations-hub")).not.toBeInTheDocument();
    expect(screen.queryByTestId("demo-strava-activity-feed")).not.toBeInTheDocument();
    expect(screen.queryByTestId("gamification-panel")).not.toBeInTheDocument();
  });
});
