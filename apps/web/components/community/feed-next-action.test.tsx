import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { en } from "@/lib/i18n/locales/en";
import { FeedNextAction } from "./feed-next-action";

vi.mock("@/lib/i18n-provider", () => ({
  useT: () => (group: string, key: string) =>
    (en as unknown as Record<string, Record<string, string>>)[group]?.[key] ?? `${group}.${key}`
}));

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

describe("<FeedNextAction />", () => {
  it("shows an honest empty state (no invented workout) and routes to TRAIN", () => {
    render(<FeedNextAction />);
    expect(screen.getByTestId("feed-next-action")).toHaveAttribute("data-state", "MISSING");
    expect(screen.getByText(en.zenith.nextActionEmpty)).toBeInTheDocument();
    expect(screen.queryByTestId("feed-next-action-profile")).not.toBeInTheDocument();
    const cta = screen.getByTestId("feed-next-action-cta");
    expect(cta).toHaveAttribute("href", "/train");
    expect(cta).toHaveTextContent(en.zenith.openTrain);
  });

  it("renders the real session with its block profile", () => {
    render(
      <FeedNextAction
        action={{
          title: "Tempo Intervals",
          meta: "Running · 45 min · Quality",
          insight: "Improve lactate threshold",
          bars: [0.5, 1, 0.25]
        }}
      />
    );
    expect(screen.getByTestId("feed-next-action")).toHaveAttribute("data-state", "AVAILABLE");
    expect(screen.getByText("Tempo Intervals")).toBeInTheDocument();
    expect(screen.getByTestId("feed-next-action-profile").children).toHaveLength(3);
    expect(screen.getByTestId("feed-next-action-cta")).toHaveTextContent(en.zenith.startWorkout);
  });

  it("shows a loading skeleton without fake values", () => {
    render(<FeedNextAction loading />);
    expect(screen.getByTestId("feed-next-action")).toHaveAttribute("data-state", "LOADING");
    expect(screen.queryByText(/min ·/)).not.toBeInTheDocument();
  });
});
