import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ZenithProfileBody } from "./zenith-profile-body";

vi.mock("@/lib/i18n-provider", () => ({
  useLanguage: () => ({ lang: "en", setLang: vi.fn() })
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

describe("ZenithProfileBody", () => {
  it("places identity and settings side by side on a wide shell", () => {
    render(
      <ZenithProfileBody
        name="Inês M."
        detail="strength"
        rows={[{ href: "/settings/privacy", label: "Privacy", testId: "profile-row-privacy" }]}
      />
    );

    expect(screen.getByTestId("zenith-profile-body")).toHaveClass("lg:grid-cols-12");
    expect(screen.getByTestId("zenith-profile-identity")).toHaveTextContent("Inês M.");
    expect(screen.getByTestId("profile-row-privacy")).toHaveAttribute("href", "/settings/privacy");
    expect(screen.getByTestId("zenith-profile-tile-wearable")).toBeInTheDocument();
  });
});
