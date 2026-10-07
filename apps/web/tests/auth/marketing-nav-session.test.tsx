import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n-provider";
import { useAuthStore } from "@/lib/auth-store";
import { MarketingNav } from "@/components/nav/marketing-nav";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...rest
  }: {
    children: React.ReactNode;
    href: string;
  } & Record<string, unknown>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  )
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/pricing"
}));

function renderNav() {
  return render(
    <LanguageProvider initialLang="en">
      <MarketingNav />
    </LanguageProvider>
  );
}

describe("marketing nav session", () => {
  it("shows sign in and get started when signed out", () => {
    useAuthStore.setState({ user: null, registered: [] });
    renderNav();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/signin");
    expect(screen.getByRole("link", { name: "Get started →" })).toHaveAttribute("href", "/signup");
    expect(screen.queryByTestId("marketing-app-entry")).not.toBeInTheDocument();
  });

  it("shows the app entry instead of sign in and get started when signed in", () => {
    useAuthStore.setState({
      user: {
        id: "firebase-uid-1",
        username: "athlete",
        name: "Athlete",
        email: "",
        role: "athlete"
      },
      registered: []
    });
    renderNav();
    const entry = screen.getByTestId("marketing-app-entry");
    expect(entry).toHaveAttribute("href", "/dashboard");
    expect(entry).toHaveTextContent("Open app");
    expect(screen.queryByRole("link", { name: "Sign in" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Get started →" })).not.toBeInTheDocument();
  });
});
