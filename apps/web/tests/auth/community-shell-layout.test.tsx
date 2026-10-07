import { describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";

const nav = vi.hoisted(() => ({ pathname: "/community" }));

vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname
}));

vi.mock("@/components/shell/marketing-shell", () => ({
  MarketingShell: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="marketing-shell">{children}</div>
  )
}));

vi.mock("@/components/shell/app-group-shell", () => ({
  AppGroupShell: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="app-group-shell">{children}</div>
  )
}));

import { useAuthStore } from "@/lib/auth-store";
import MarketingLayout from "@/app/(marketing)/layout";

const athlete = {
  id: "firebase-uid-1",
  username: "athlete",
  name: "Athlete",
  email: "",
  role: "athlete" as const
};

describe("marketing layout community shell", () => {
  it("renders community inside the app shell when signed in", () => {
    nav.pathname = "/community";
    useAuthStore.setState({ user: athlete, registered: [] });
    render(
      <MarketingLayout>
        <h1>Community</h1>
      </MarketingLayout>
    );
    expect(screen.getByTestId("community-app-shell")).toBeInTheDocument();
    expect(screen.getByTestId("app-group-shell")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Community" })).toBeInTheDocument();
    expect(screen.queryByTestId("marketing-shell")).not.toBeInTheDocument();
  });

  it("keeps anonymous community and other marketing routes in the marketing shell", () => {
    nav.pathname = "/community";
    useAuthStore.setState({ user: null, registered: [] });
    const { rerender } = render(
      <MarketingLayout>
        <h1>Community</h1>
      </MarketingLayout>
    );
    expect(screen.getByTestId("marketing-shell")).toBeInTheDocument();
    expect(screen.queryByTestId("app-group-shell")).not.toBeInTheDocument();

    act(() => {
      nav.pathname = "/pricing";
      useAuthStore.setState({ user: athlete, registered: [] });
    });
    rerender(
      <MarketingLayout>
        <h1>Pricing</h1>
      </MarketingLayout>
    );
    expect(screen.getByTestId("marketing-shell")).toBeInTheDocument();
    expect(screen.queryByTestId("community-app-shell")).not.toBeInTheDocument();
  });
});
