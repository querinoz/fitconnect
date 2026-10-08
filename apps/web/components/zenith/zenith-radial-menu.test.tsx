import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ZENITH_RADIAL_LABELS, zenithRadialLabels } from "./bar-labels";
import { RADIAL_CANVA_POSITIONS, radialItemCenters, radialWidth } from "./radial-geometry";
import { ZENITH_RADIAL_ITEMS, ZenithRadialMenu } from "./zenith-radial-menu";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

describe("radial geometry (Canva 02)", () => {
  it("caps the width at 430 px and uses the six Canva positions", () => {
    expect(radialWidth(390)).toBe(390);
    expect(radialWidth(1440)).toBe(430);
    const c = radialItemCenters(6, 390);
    expect(c[0]).toEqual([0, -0.53 * 390]);
    expect(c[3]![1]).toBeCloseTo(0.52 * 390);
    expect(RADIAL_CANVA_POSITIONS).toHaveLength(6);
    expect(radialItemCenters(0, 390)).toEqual([]);
    expect(radialItemCenters(4, 390)).toHaveLength(4);
  });
});

describe("ZenithRadialMenu", () => {
  it("lists Treino, Nutrição, Sono, Definições, Insights, Recuperação clockwise from the top", () => {
    render(<ZenithRadialMenu open labels={zenithRadialLabels("pt")} onClose={() => {}} />);
    const labels = ZENITH_RADIAL_ITEMS.map((i) => screen.getByTestId(`zenith-radial-${i.key}`).textContent);
    expect(labels).toEqual(["Treino", "Nutrição", "Sono", "Definições", "Insights", "Recuperação"]);
    expect(screen.getByRole("dialog", { name: "Atalhos" })).toBeInTheDocument();
  });

  it("navigates and closes on an item; closes on X and Escape", () => {
    const onClose = vi.fn();
    render(<ZenithRadialMenu open labels={zenithRadialLabels("pt")} onClose={onClose} />);
    fireEvent.click(screen.getByTestId("zenith-radial-nutrition"));
    expect(push).toHaveBeenCalledWith("/nutrition");
    fireEvent.click(screen.getByTestId("zenith-radial-close"));
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("renders nothing when closed and has every label in six languages", () => {
    const { container } = render(<ZenithRadialMenu open={false} labels={zenithRadialLabels("en")} onClose={() => {}} />);
    expect(container).toBeEmptyDOMElement();
    for (const l of Object.values(ZENITH_RADIAL_LABELS)) for (const v of Object.values(l)) expect(v.trim()).not.toBe("");
  });
});
