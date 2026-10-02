import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ActiveExperienceSwitcher } from "./active-experience-switcher";
import { useAuthStore } from "@/lib/auth-store";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn() })
}));

function stubIdentity(me: { capabilities: string[]; activeMode: string; coach: { entitled: boolean; state: string } } | null) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/api/v1/identity/active-mode") && init?.method === "PUT") {
        return {
          ok: true,
          json: async () => ({ activeMode: "coach", capabilities: ["athlete", "coach"] })
        };
      }
      if (url.includes("/api/v1/identity/me")) {
        return me ? { ok: true, json: async () => ({ uid: "athlete", ...me }) } : { ok: false, json: async () => ({}) };
      }
      return { ok: false, json: async () => ({}) };
    })
  );
}

describe("ActiveExperienceSwitcher (athlete-first)", () => {
  beforeEach(() => {
    push.mockReset();
    vi.unstubAllEnvs();
    useAuthStore.setState({
      user: {
        id: "athlete",
        username: "Athlete",
        name: "Inês M.",
        email: "ines@fitconnect.local",
        role: "athlete",
        athleteId: "a-ines"
      },
      registered: []
    });
  });

  it("an athlete without the coach entitlement sees Become a Coach — no role switch", async () => {
    stubIdentity({ capabilities: ["athlete"], activeMode: "athlete", coach: { entitled: false, state: "NOT_COACH" } });
    render(<ActiveExperienceSwitcher />);
    expect(screen.getByTestId("mode_option_athlete")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId("coach_not_active")).toBeInTheDocument());
    expect(screen.queryByTestId("mode_option_coach")).not.toBeInTheDocument();
    expect(screen.getByTestId("unlock_coach_cta")).toHaveAttribute("href", "/profile/coach");
  });

  it("an unreachable identity service never yields a coach option", async () => {
    stubIdentity(null);
    render(<ActiveExperienceSwitcher />);
    await waitFor(() => expect(screen.getByTestId("coach_not_active")).toBeInTheDocument());
    expect(screen.queryByTestId("mode_option_coach")).not.toBeInTheDocument();
  });

  it("an entitled coach switches athlete → coach without clearing the session", async () => {
    stubIdentity({
      capabilities: ["athlete", "coach"],
      activeMode: "athlete",
      coach: { entitled: true, state: "COACH_ACTIVE" }
    });
    const user = userEvent.setup();
    render(<ActiveExperienceSwitcher />);
    await user.click(await screen.findByTestId("mode_option_coach"));
    await waitFor(() => {
      expect(useAuthStore.getState().user?.role).toBe("coach");
    });
    expect(useAuthStore.getState().user?.id).toBe("athlete");
    expect(push).toHaveBeenCalledWith("/coach/dashboard");
  });
});
