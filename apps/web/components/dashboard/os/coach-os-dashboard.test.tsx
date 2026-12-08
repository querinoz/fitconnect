import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CoachOsDashboard } from "./coach-os-dashboard";

vi.mock("@/lib/i18n-provider", () => ({
  useT: () => (ns: string, key: string) => `${ns}.${key}`,
  formatMsg: (_tpl: string, vars?: Record<string, unknown>) => JSON.stringify(vars ?? {})
}));
vi.mock("@/lib/hooks/use-in-elite-shell", () => ({ useInEliteShell: () => true }));
vi.mock("@/lib/shell/shell-store", () => ({
  useShellStore: (sel: (s: { setNotificationsOpen: () => void }) => unknown) =>
    sel({ setNotificationsOpen: vi.fn() })
}));
vi.mock("./athletes-list-panel", () => ({
  AthletesListPanel: () => <div data-testid="coach-athletes-panel" className="eos-surface-plate" />
}));
vi.mock("./coach-roster-map", () => ({
  CoachRosterMap: ({ athleteCount }: { athleteCount?: number }) => (
    <div data-testid="coach-roster-map">{athleteCount ?? 0}</div>
  )
}));
vi.mock("./earnings-chart", () => ({
  EarningsChart: () => <div data-testid="coach-earnings-chart">blank</div>
}));
vi.mock("./coach-alerts", () => ({
  AlertCards: () => <p data-testid="coach-alerts-empty">No roster alerts yet</p>,
  PayoutSummary: () => <div data-testid="coach-payout-summary" />
}));
vi.mock("./program-builder-panel", () => ({ ProgramBuilderPanel: () => null }));
vi.mock("./plan-builder-preview", () => ({ PlanBuilderPreview: () => null }));
vi.mock("./ai-insights-panel", () => ({ AiInsightsPanel: () => null }));
vi.mock("@/components/dashboard/coach-strava-feed", () => ({ CoachStravaFeed: () => null }));
vi.mock("@/components/gamification/gamification-panel", () => ({ GamificationPanel: () => null }));
vi.mock("@/components/dashboard/elite", () => ({
  EliteBentoMotion: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={className}>{children}</div>
  ),
  EliteBentoMotionItem: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={className}>{children}</div>
  )
}));

describe("CoachOsDashboard desktop layout", () => {
  it("uses asymmetric 12-col glass columns and does not invent roster size", () => {
    render(
      <CoachOsDashboard coachId="t-002" coachName="Tomás Ribeiro" athleteCount={0} netPayout="—" />
    );

    const bento = screen.getByTestId("coach-desktop-bento").querySelector(".lg\\:grid-cols-12") ?? screen.getByTestId("coach-desktop-bento").firstElementChild;
    expect(bento?.className).toContain("lg:grid-cols-12");
    expect(screen.getByTestId("coach-desktop-primary").parentElement?.className).toContain("lg:col-span-3");
    expect(screen.getByTestId("coach-desktop-center").parentElement?.className).toContain("lg:col-span-6");
    expect(screen.getByTestId("coach-desktop-tools").parentElement?.className).toContain("lg:col-span-3");
    const maps = screen.getAllByTestId("coach-roster-map");
    expect(maps.length).toBeGreaterThan(0);
    expect(maps.every((el) => el.textContent === "0")).toBe(true);
    expect(screen.getByTestId("coach-alerts-empty")).toHaveTextContent(/never invent|No roster alerts/i);
    expect(screen.getByTestId("coach-earnings-chart")).toBeInTheDocument();
  });
});
