import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/auth-gate", () => ({
  AuthGate: ({ children }: { children: React.ReactNode }) => children
}));
vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (sel: (s: { user: { coachId: string; role: string } }) => unknown) =>
    sel({ user: { coachId: "t-002", role: "coach" } })
}));
vi.mock("@/lib/hooks/use-media-query", () => ({ useStitchMobile: () => false }));
vi.mock("@/lib/i18n-provider", () => ({
  useLocale: () => ({ mobileApp: { coach: { amberReadiness: "amber", greenReadiness: "green" } } })
}));
vi.mock("@/components/shell/elite", () => ({
  EliteAppPage: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
}));
vi.mock("@/components/app/roster-list", () => ({
  RosterList: () => <p>No athletes on this roster.</p>
}));
vi.mock("@/components/app/sessions-list", () => ({
  SessionsList: () => <p>No sessions yet</p>
}));

describe("Coach roster/sessions desktop layout", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ roster: [], sessions: [] })
      })
    );
  });

  it("roster uses 7/5 surface plates and stays empty", async () => {
    const { default: CoachRosterPage } = await import("@/app/(app)/coach/roster/page");
    render(<CoachRosterPage />);
    expect(screen.getByTestId("coach-roster-desktop").className).toContain("lg:grid-cols-12");
    expect(screen.getByTestId("coach-roster-primary")).toHaveClass("lg:col-span-7");
    expect(screen.getByTestId("coach-roster-aside").className).toContain("eos-surface-plate");
    await waitFor(() => {
      expect(screen.getByText(/no athletes on this roster/i)).toBeInTheDocument();
    });
  });

  it("sessions uses 7/5 surface plates and stays empty", async () => {
    const { default: CoachSessionsPage } = await import("@/app/(app)/coach/sessions/page");
    render(<CoachSessionsPage />);
    expect(screen.getByTestId("coach-sessions-desktop").className).toContain("lg:grid-cols-12");
    expect(screen.getByTestId("coach-sessions-primary")).toHaveClass("lg:col-span-7");
    expect(screen.getByTestId("coach-sessions-aside").className).toContain("eos-surface-plate");
    await waitFor(() => {
      expect(screen.getByText(/no sessions yet/i)).toBeInTheDocument();
    });
  });
});
