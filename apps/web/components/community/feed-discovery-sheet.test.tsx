import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { en } from "@/lib/i18n/locales/en";
import { FeedDiscoverySheet } from "./feed-discovery-sheet";

vi.mock("@/lib/i18n-provider", () => ({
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

describe("<FeedDiscoverySheet />", () => {
  it("lists the Android discovery destinations on real web routes", () => {
    render(<FeedDiscoverySheet open onClose={() => {}} />);
    expect(screen.getByTestId("feed_menu_profile")).toHaveAttribute("href", "/profile");
    expect(screen.getByTestId("feed_menu_find_coach")).toHaveAttribute("href", "/coaches");
    expect(screen.getByTestId("feed_menu_nearby")).toHaveAttribute("href", "/map");
    expect(screen.getByTestId("feed_menu_notifications")).toHaveAttribute("href", "/notifications");
    expect(screen.getByTestId("feed_menu_history")).toHaveAttribute("href", "/train");
    expect(screen.getByTestId("feed_menu_goals")).toHaveAttribute("href", "/achievements");
    expect(screen.getByRole("navigation", { name: en.zenith.discoverMenu })).toBeInTheDocument();
  });

  it("renders nothing while closed", () => {
    render(<FeedDiscoverySheet open={false} onClose={() => {}} />);
    expect(screen.queryByTestId("feed_side_sheet")).not.toBeInTheDocument();
  });
});
