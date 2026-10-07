import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { en } from "@/lib/i18n/locales/en";
import CommunityPage from "@/app/(marketing)/community/page";

vi.mock("@/lib/i18n-provider", () => ({
  useLocale: () => en,
  useT: () => (group: string, key: string) => {
    const table = (en as unknown as Record<string, Record<string, unknown>>)[group];
    const value = table?.[key];
    return typeof value === "string" ? value : key;
  }
}));

vi.mock("@/lib/realtime/use-channel", () => ({
  useChannel: () => ({ messages: [], send: vi.fn() })
}));

describe("community page honesty", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          posts: [
            {
              id: "db-post-1",
              author: { name: "Alex", avatar: "", sport: "Running" },
              kind: "Check-in",
              text: "Persisted clubhouse note",
              likes: 0,
              comments: 0,
              ago: "1m"
            }
          ]
        })
      })
    );
  });

  it("shows persisted posts and honest empty aggregates", async () => {
    render(<CommunityPage />);
    expect(await screen.findByText(/persisted clubhouse note/i)).toBeInTheDocument();
    expect(screen.getByTestId("community-stats")).toHaveAttribute("data-state", "UNAVAILABLE");
    expect(screen.getByTestId("community-celebrations")).toHaveAttribute("data-state", "UNAVAILABLE");
    expect(screen.getByTestId("community-connection")).toHaveAttribute("data-state", "NOT_CONNECTED");
    expect(screen.getByTestId("community-clubs")).toHaveAttribute("data-state", "NOT_CONNECTED");
    expect(screen.getByTestId("community-meetups")).toHaveAttribute("data-state", "NOT_CONNECTED");
    expect(screen.queryByText("2,184")).not.toBeInTheDocument();
    expect(screen.queryByText("12,604")).not.toBeInTheDocument();
    expect(screen.queryByText("Community live")).not.toBeInTheDocument();
    expect(screen.queryByText(/Inês P\.|Aoife C\.|Daniel R\.|Luca M\.|Hana Okafor/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Sub-3 marathon|Yoga moms of Lisbon|Spring strength meet/)).not.toBeInTheDocument();
  });
});
