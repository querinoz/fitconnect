import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import { en } from "@/lib/i18n/locales/en";
import { AscendZenithScreen } from "./ascend-zenith-screen";

vi.mock("@/lib/i18n-provider", () => ({
  useLanguage: () => ({ lang: "en", setLang: vi.fn() }),
  useT: () => (group: string, key: string) =>
    (en as unknown as Record<string, Record<string, string>>)[group]?.[key] ?? `${group}.${key}`,
  useLocale: () => en
}));

vi.mock("next/link", () => ({
  default({ children, href, ...rest }: { children: React.ReactNode; href: string } & Record<string, unknown>) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  }
}));

function mockFetch(routes: Record<string, { status: number; body: unknown }>) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo) => {
      const url = String(input);
      const hit = Object.entries(routes).find(([k]) => url.includes(k));
      const r = hit?.[1] ?? { status: 404, body: {} };
      return new Response(JSON.stringify(r.body), { status: r.status });
    })
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("<AscendZenithScreen />", () => {
  it("shows honest states when no data source exists (no invented biometrics)", async () => {
    mockFetch({
      "/api/v1/readiness": { status: 200, body: { score: null, hrvMs: null, sleepHours: null, restingHrBpm: null } },
      "/api/v1/training/today": { status: 503, body: {} },
      "/api/v1/ascend/progression": { status: 503, body: { error: "persistence_not_configured" } },
      "/api/v1/devices/status": { status: 200, body: { devices: [{ providerId: "GARMIN", status: "NOT_CONNECTED" }] } }
    });
    render(<AscendZenithScreen />);
    expect(screen.getByRole("heading", { name: /^Ascend$/i })).toBeInTheDocument();
    expect(screen.getByTestId("ascend-desktop")).toHaveClass("lg:max-w-6xl");
    expect(screen.getByTestId("ascend-desktop-bento")).toHaveClass("lg:grid-cols-12");
    expect(screen.getByTestId("ascend-desktop-primary")).toHaveClass("lg:col-span-7");
    expect(screen.getByTestId("ascend-desktop-tools")).toHaveClass("lg:col-span-5");
    const glance = screen.getByTestId("ascend-glance");
    await waitFor(() => expect(within(glance).getByRole("img", { name: /readiness: missing/i })).toBeInTheDocument());
    expect(within(glance).getByRole("img", { name: /recovery: not connected/i })).toBeInTheDocument();
    expect(within(glance).getByRole("img", { name: /load: missing/i })).toBeInTheDocument();
    expect(await screen.findByText(en.zenith.noDevices)).toBeInTheDocument();
    expect(screen.queryByText(/\d+\s*ms$/)).not.toBeInTheDocument();
    expect(screen.getByText(/progression is unavailable/i)).toBeInTheDocument();
  });

  it("renders real readiness, sleep and HRV when the API provides them", async () => {
    mockFetch({
      "/api/v1/readiness": { status: 200, body: { score: 78, hrvMs: 58, sleepHours: 7.5, restingHrBpm: 52 } },
      "/api/v1/devices/status": { status: 200, body: { devices: [{ providerId: "GARMIN", status: "SYNCED" }] } },
      "/api/v1/ascend/progression": { status: 200, body: { progression: { badges: ["early_bird"], streakDays: 2, totalXp: 10 } } }
    });
    render(<AscendZenithScreen />);
    const glance = screen.getByTestId("ascend-glance");
    expect(await within(glance).findByRole("img", { name: "Readiness: 78" })).toBeInTheDocument();
    expect(within(glance).getByRole("img", { name: "Sleep: 7h 30m" })).toBeInTheDocument();
    expect(await screen.findByText("Early bird")).toBeInTheDocument();
    expect(screen.getByText("Garmin")).toBeInTheDocument();
  });
});
