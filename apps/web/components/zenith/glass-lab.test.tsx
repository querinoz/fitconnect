import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { GLASS_LAB_BACKDROPS, GlassLab } from "./glass-lab";

describe("Glass test lab", () => {
  it("renders five backdrop labels and points level 2 at each backdrop file", () => {
    render(<GlassLab />);

    const rows = screen.getAllByTestId("glass-lab-backdrop");
    expect(rows).toHaveLength(5);

    for (const backdrop of GLASS_LAB_BACKDROPS) {
      expect(screen.getByRole("heading", { name: backdrop.label })).toBeInTheDocument();
    }

    for (const row of rows) {
      const src = row.getAttribute("data-backdrop-src");
      const image = row.querySelector("feImage");
      expect(src).toBeTruthy();
      expect(image?.getAttribute("href")).toBe(src);
      expect(image?.getAttribute("href")).not.toMatch(/gradient|zenith-sample/i);
      expect(row.textContent).toMatch(/experimental/i);
    }
  });
});
