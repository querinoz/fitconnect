import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ROUTE_BOUNDARY_COPY, RouteError, RouteLoading } from "./route-boundary";

vi.mock("next/link", () => ({ default: ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a> }));
vi.mock("@/lib/i18n-provider", () => ({ useLanguage: () => ({ lang: "pt" }) }));

describe("route boundaries", () => {
  it("error boundary is localised and never renders the raw message", () => {
    const err = Object.assign(new Error("relation \"secret_table\" does not exist"), { digest: "abc123" });
    render(<RouteError error={err} reset={() => {}} />);
    expect(screen.getByTestId("route-error")).toHaveTextContent(ROUTE_BOUNDARY_COPY.pt.title);
    expect(screen.queryByText(/secret_table/)).toBeNull();
    expect(screen.getByText("abc123")).toBeInTheDocument();
  });
  it("loading boundary is an accessible status", () => {
    render(<RouteLoading />);
    expect(screen.getByRole("status")).toHaveTextContent(ROUTE_BOUNDARY_COPY.pt.loading);
  });
  it("all six languages are complete", () => {
    for (const c of Object.values(ROUTE_BOUNDARY_COPY)) for (const v of Object.values(c)) expect(v.trim()).not.toBe("");
  });
});
