import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FEED_TABS_COPY, FeedCreateFab, FeedTabs } from "./feed-tabs";

vi.mock("next/link", () => ({ default: ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a> }));

describe("Feed tabs + create FAB (mockup 10)", () => {
  it("renders Seguindo / Explorar / Para ti as accessible tabs", () => {
    const onChange = vi.fn();
    render(<FeedTabs lang="pt" value="explore" onChange={onChange} />);
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["Seguindo", "Explorar", "Para ti"]);
    expect(screen.getByRole("tab", { name: "Explorar" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("tab", { name: "Para ti" }));
    expect(onChange).toHaveBeenCalledWith("forYou");
  });
  it("FAB has an accessible name and fires the composer", () => {
    const onPress = vi.fn();
    render(<FeedCreateFab label={FEED_TABS_COPY.pt.create} onPress={onPress} />);
    fireEvent.click(screen.getByRole("button", { name: "Criar publicação" }));
    expect(onPress).toHaveBeenCalled();
  });
  it("copy complete in six languages", () => {
    for (const c of Object.values(FEED_TABS_COPY)) {
      expect(c.hello("A")).toContain("A");
      for (const [k, v] of Object.entries(c)) if (typeof v === "string") expect(v.trim(), k).not.toBe("");
    }
  });
});
