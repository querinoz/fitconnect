import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TrainExperience } from "./train-experience";

vi.mock("next/link", () => ({
  default({
    children,
    href,
    ...rest
  }: {
    children: React.ReactNode;
    href: string;
  } & Record<string, unknown>) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
}));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: { user: { id: string } | null }) => unknown) =>
    selector({ user: { id: "athlete" } })
}));

describe("TrainExperience", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo) => {
        const url = String(input);
        if (url.includes("/api/v1/readiness")) {
          return new Response(JSON.stringify({ score: null, source: "insufficient_data" }), {
            status: 200
          });
        }
        if (url.includes("/api/v1/workout-sessions")) {
          return new Response(JSON.stringify({ error: "persistence_not_configured" }), {
            status: 503
          });
        }
        return new Response("{}", { status: 404 });
      })
    );
  });

  it("completes a catalog session without inventing heart rate", async () => {
    const user = userEvent.setup();
    render(<TrainExperience />);

    expect(screen.getByText(/your session is about to begin/i)).toBeInTheDocument();
    expect(screen.getByTestId("train-desktop-bento")).toHaveClass("lg:grid-cols-12");
    expect(screen.getByTestId("train-desktop-primary")).toHaveClass("lg:col-span-8");
    expect(screen.getByTestId("train-desktop-tools")).toHaveClass("lg:col-span-4");
    // Readiness is fetched async: LOADING first, then an explicit unavailable state (never a number).
    const readinessCard = screen.getByTestId("train-readiness-card");
    expect(await within(readinessCard).findByText(/sem dados/i)).toBeInTheDocument();
    expect(readinessCard).not.toHaveTextContent(/\d+\s*\/100/);
    expect(screen.queryByText(/142 bpm|\d+ kcal/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /restore session/i }));
    expect(screen.getByTestId("train-prep")).toBeInTheDocument();
    await user.click(screen.getByTestId("train-start"));
    expect(screen.getByTestId("train-live")).toBeInTheDocument();
    expect(screen.queryByText(/heart-rate zone/i)).not.toBeInTheDocument();

    await user.click(screen.getByTestId("train-log-set"));
    const rest = await screen.findByTestId("train-rest").catch(() => null);
    if (rest) {
      await user.click(screen.getByTestId("train-skip-rest"));
    }
    const finish = screen.queryByRole("button", { name: /finish session/i });
    if (finish) await user.click(finish);
    const complete = await screen.findByTestId("train-complete").catch(() => null);
    if (!complete) {
      const stillLive = screen.queryByTestId("train-live");
      if (stillLive) {
        await user.click(screen.getByRole("button", { name: /finish session/i }));
      }
    }
    expect(await screen.findByTestId("train-complete")).toBeInTheDocument();
    expect(await screen.findByText("Device")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(/not configured/i);
  });

  it("runs Fight Mode pause, resume, and complete without inventing force", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/train?sport=martial_arts");
    render(<TrainExperience />);

    const boxing = await screen.findByRole("button", { name: /Boxing bag — 5×3/i });
    await user.click(boxing);
    expect(await screen.findByTestId("combat-prep")).toBeInTheDocument();
    await user.click(screen.getByTestId("train-start"));
    expect(screen.getByTestId("combat-live")).toBeInTheDocument();
    expect(screen.getByTestId("combat-telemetry")).toHaveTextContent("MISSING");
    expect(screen.queryByText(/142 bpm|\d+ kcal|900 n/i)).not.toBeInTheDocument();
    await user.click(screen.getByTestId("combat-pause"));
    expect(screen.getByTestId("train-paused")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Resume$/i }));
    expect(screen.getByTestId("combat-live")).toBeInTheDocument();
    await user.click(screen.getByTestId("combat-finish"));
    expect(await screen.findByTestId("train-complete")).toBeInTheDocument();
  });

  it("acts on ?fc_action=start|pause from the desktop app and strips the param", async () => {
    window.history.pushState({}, "", "/train?fc_action=start");
    const first = render(<TrainExperience />);
    expect(await screen.findByTestId("train-live")).toBeInTheDocument();
    expect(window.location.search).not.toContain("fc_action");
    first.unmount();

    window.history.pushState({}, "", "/train?fc_action=pause&sport=strength");
    render(<TrainExperience />);
    expect(await screen.findByRole("button", { name: /^resume$/i })).toBeInTheDocument();
    expect(window.location.search).toBe("?sport=strength");
    window.history.pushState({}, "", "/train");
  });
});
