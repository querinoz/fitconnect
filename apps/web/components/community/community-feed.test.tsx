import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { en } from "@/lib/i18n/locales/en";
import { CommunityFeed } from "./community-feed";

vi.mock("@/lib/i18n-provider", () => ({
  useT: () => (group: string, key: string) =>
    (en as unknown as Record<string, Record<string, string>>)[group]?.[key] ?? `${group}.${key}`
}));

vi.mock("@/lib/realtime/use-channel", () => ({
  useChannel: () => ({ messages: [], send: vi.fn() })
}));

describe("CommunityFeed", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("does not publish a local fake post when the API fails", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string, init?: RequestInit) => {
        if (init?.method === "POST") {
          return Promise.resolve({
            ok: false,
            status: 401,
            json: async () => ({ error: "unauthorized" })
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({ posts: [] })
        });
      })
    );
    render(<CommunityFeed filteredIds={null} />);
    expect(await screen.findByText(/your squad is quiet/i)).toBeInTheDocument();
    // Composer is collapsed to one row (Canva feed hierarchy) until the athlete opens it.
    expect(screen.queryByPlaceholderText(/share a pr/i)).not.toBeInTheDocument();
    await user.click(screen.getByTestId("feed-composer-open"));
    await user.type(screen.getByPlaceholderText(/share a pr/i), "New PR");
    await user.click(screen.getByRole("button", { name: /post to feed/i }));
    expect(await screen.findByText(/sign in to post/i)).toBeInTheDocument();
    expect(screen.queryByText(/just now/i)).not.toBeInTheDocument();
  });

  it("does not map clap reactions to comment counts", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string) => {
        if (String(url).includes("/comments")) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: async () => ({ comments: [] })
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            posts: [
              {
                id: "p1",
                author: { name: "Ines", avatar: "/a.png", sport: "Running" },
                kind: "Check-in",
                text: "Easy miles",
                likes: 2,
                comments: 9,
                ago: "1h"
              }
            ]
          })
        });
      })
    );
    const user = userEvent.setup();
    render(<CommunityFeed filteredIds={null} />);
    expect(await screen.findByText(/easy miles/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "React 🔥, 2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "React 👏, 0" })).toBeInTheDocument();
    const comments = screen.getByRole("button", { name: "Comments (9)" });
    await user.click(comments);
    expect(await screen.findByText(/no comments yet/i)).toBeInTheDocument();
  });
});
