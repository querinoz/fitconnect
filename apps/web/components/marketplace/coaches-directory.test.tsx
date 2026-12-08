import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CoachesDirectory } from "@/components/marketplace/coaches-directory";

vi.mock("@/lib/i18n-provider", () => ({
  useLanguage: () => ({ lang: "pt" })
}));

describe("CoachesDirectory desktop layout", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ coaches: [], source: "empty" })
      })
    );
  });

  it("uses asymmetric 7/5 surface plates and keeps an empty directory empty", async () => {
    render(<CoachesDirectory />);

    const root = screen.getByTestId("coaches-directory");
    expect(root.className).toContain("lg:grid-cols-12");
    expect(screen.getByTestId("coaches-directory-primary")).toHaveClass("lg:col-span-7");
    expect(screen.getByTestId("coaches-directory-aside").className).toContain("lg:col-span-5");
    expect(screen.getByTestId("coaches-directory-aside").className).toContain("eos-surface-plate");
    expect(screen.getByTestId("coaches-directory-header").className).toContain("eos-surface-plate");

    await waitFor(() => {
      expect(screen.getByTestId("coaches-empty")).toHaveTextContent(/ainda não há treinadores/i);
    });
    expect(screen.queryAllByTestId("coach-row")).toHaveLength(0);
  });
});
