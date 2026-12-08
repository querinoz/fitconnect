import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/lib/i18n-provider";
import HelpPage from "@/app/(app)/help/page";

vi.mock("@/components/auth-gate", () => ({
  AuthGate: ({ children }: { children: React.ReactNode }) => children
}));

describe("Help page", () => {
  it("uses a desktop grid and keeps the FAQ", () => {
    render(
      <LanguageProvider initialLang="en">
        <HelpPage />
      </LanguageProvider>
    );

    const page = screen.getByTestId("help-page");
    expect(page.className).toContain("lg:max-w-6xl");
    expect(screen.getByTestId("help-faq")).toHaveClass("lg:col-span-7");
    expect(screen.getByTestId("help-faq").className).toContain("eos-surface-plate");
    expect(screen.getByTestId("help-aside")).toHaveClass("lg:col-span-5");
    expect(screen.getByTestId("help-aside").className).toContain("eos-surface-plate");
    expect(screen.getByTestId("help-faq-2")).toHaveTextContent(/no data/i);
  });
});
