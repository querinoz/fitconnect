import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FeedEditorialColumn } from "./feed-editorial-column";

vi.mock("@/lib/i18n-provider", () => ({
  useLanguage: () => ({ lang: "en" }),
  useT: () => (_ns: string, key: string) => key
}));

vi.mock("./feed-next-action", () => ({
  FeedNextAction: ({ action }: { action: { title?: string } | null }) => (
    <div data-testid="feed-next-action">{action?.title ?? "missing"}</div>
  )
}));

describe("FeedEditorialColumn", () => {
  it("is a glass editorial plate with honest empty copy and no invented session", () => {
    render(<FeedEditorialColumn action={null} loading={false} />);

    const plate = screen.getByTestId("feed-context");
    expect(plate.getAttribute("data-glass")).toBe("1");
    expect(plate.className).toContain("eos-feed-editorial");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(/quiet|squad/i);
    expect(screen.getByTestId("feed-next-action")).toHaveTextContent("missing");
    expect(screen.queryByText(/HR|bpm|coach.*online/i)).not.toBeInTheDocument();
  });
});
