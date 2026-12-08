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

  it("annotates blur ≠ liquid and keeps experimental feImage sampling", () => {
    render(<GlassLab />);

    const compare = screen.getByTestId("glass-lab-blur-vs-liquid");
    expect(compare).toHaveTextContent(/Blur ≠ liquid/i);
    expect(screen.getByTestId("glass-lab-blur-annotation")).toHaveTextContent(/Does not bend/i);
    expect(screen.getByTestId("glass-lab-experimental-badge")).toHaveTextContent(/Experimental/i);

    const level2 = compare.querySelector('[data-glass-mode="level-2"]');
    expect(level2).toHaveAttribute("data-glass-experimental", "true");
    expect(level2?.querySelector("feImage")?.getAttribute("href")).toBe(GLASS_LAB_BACKDROPS[1].src);
    expect(level2?.className).toMatch(/zenith-glass-lab__l2/);
    expect(compare.textContent).toMatch(/not live page refraction/i);
    expect(screen.getByTestId("glass-lab-clarity-note")).toHaveTextContent(/not true liquid glass/i);
    expect(screen.getByTestId("glass-lab-missing-liquid")).toHaveTextContent(/Missing — true liquid/i);
  });
});
