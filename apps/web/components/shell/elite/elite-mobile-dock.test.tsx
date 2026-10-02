import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Home, Map as MapIcon, Trophy, UserRound } from "lucide-react";
import { EliteMobileDock } from "./elite-mobile-dock";
import type { ShellNavItem } from "@/lib/shell/nav-config";

/** Canva Zenith: Feed · Map · [TRAIN] · Ascend · Profile */
const items: ShellNavItem[] = [
  { href: "/feed", label: "Feed", icon: Home },
  { href: "/map", label: "Map", icon: MapIcon },
  { href: "/dashboard", label: "Ascend", icon: Trophy },
  { href: "/profile", label: "Profile", icon: UserRound }
];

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

describe("<EliteMobileDock />", () => {
  it("keeps four destinations and adds a Train FAB with ChevronUp", () => {
    render(
      <EliteMobileDock
        items={items}
        active="/feed"
        trainHref="/train"
        trainLabel="Train"
      />
    );
    expect(screen.getByLabelText("Feed")).toHaveAttribute("aria-current", "page");
    expect(screen.getByLabelText("Map")).toHaveAttribute("href", "/map");
    expect(screen.getByLabelText("Ascend")).toHaveAttribute("href", "/dashboard");
    expect(screen.getByLabelText("Train")).toHaveAttribute("href", "/train");
    expect(screen.getByTestId("zenith-train-fab")).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(5);
  });

  it("does not add Train when trainHref is omitted", () => {
    render(<EliteMobileDock items={items} active="/profile" />);
    expect(screen.queryByLabelText("Train")).not.toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(4);
  });
});
