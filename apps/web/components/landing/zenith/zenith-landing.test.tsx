import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { landingZenithDe } from "@/lib/landing/copy-de";
import { landingZenithEn } from "@/lib/landing/copy-en";
import { landingZenithEs } from "@/lib/landing/copy-es";
import { landingZenithFr } from "@/lib/landing/copy-fr";
import { landingZenithIt } from "@/lib/landing/copy-it";
import { landingZenithPt } from "@/lib/landing/copy-pt";
import { LANDING_SCENES, REGISTERED_SPORTS } from "@/lib/landing/sport-scenes";
import { SPORT_REGISTRY } from "@/lib/sport-intelligence/sport-registry";
import { SUPPORTED_LANGS } from "@/lib/i18n/types";
import { licenceGate, SPORT_HANDOFFS } from "@/lib/landing/scene-journey";
import { ZenithLanding } from "./zenith-landing";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }), usePathname: () => "/" }));

const CHAPTERS = ["top", "sports", "how", "recovery", "train", "map", "nutrition", "intelligence", "ecosystem", "ascend", "coach", "devices", "world", "start"];

const LOCALES = { en: landingZenithEn, pt: landingZenithPt, es: landingZenithEs, fr: landingZenithFr, de: landingZenithDe, it: landingZenithIt };

function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, shape(v)]));
  }
  return typeof value;
}

function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  return out;
}

describe("landing copy — product truth (design/landing/DIRECTION.md §7)", () => {
  it("every locale has the complete English shape and no empty strings", () => {
    const reference = shape(landingZenithEn);
    for (const [lang, copy] of Object.entries(LOCALES)) {
      expect(shape(copy), lang).toEqual(reference);
      expect(strings(copy).filter((s) => s.trim() === ""), lang).toEqual([]);
    }
  });

  it("claims no traction, ratings, testimonials, prices or hype", () => {
    const forbidden = [
      /\b\d[\d.,]*\s*\+?\s*(users|athletes|coaches|members|downloads|utilizadores|atletas|treinadores)\b/i,
      /★|\brating\b|\bavalia/i,
      /[€$£]\s?\d/,
      /revolution|game[- ]chang|next[- ]gen|ai[- ]powered|world'?s (best|first)/i,
      /\bguarantee|\bgarant/i
    ];
    for (const [lang, copy] of Object.entries(LOCALES)) {
      for (const text of strings(copy)) {
        for (const pattern of forbidden) expect(`${lang}: ${text}`).not.toMatch(pattern);
      }
    }
  });

  it("only shows registered sports and states the registry size truthfully", () => {
    for (const scene of LANDING_SCENES) expect(SPORT_REGISTRY[scene.sport], scene.id).toBeDefined();
    expect(REGISTERED_SPORTS.length).toBe(Object.keys(SPORT_REGISTRY).length);
    expect(LANDING_SCENES.map((s) => s.sport)).not.toContain("SURFING");
  });
});

describe("<ZenithLanding /> (server-rendered chapters + islands)", () => {
  it("renders one h1, every chapter, and CTAs to sign-up in every locale", () => {
    for (const lang of SUPPORTED_LANGS) {
      const { container, unmount } = render(<ZenithLanding lang={lang} />);
      expect(container.querySelectorAll("h1"), lang).toHaveLength(1);
      for (const id of CHAPTERS) expect(container.querySelector(`#${id}`), `${lang} #${id}`).not.toBeNull();
      expect(container.querySelectorAll('a[href="/signup"]').length).toBeGreaterThanOrEqual(3);
      expect(container.querySelector('a[href*="github.com"]')).toBeNull();
      unmount();
    }
  });

  it("renders the requested language's copy (no client i18n bundle involved)", () => {
    const { container, unmount } = render(<ZenithLanding lang="pt" />);
    expect(container.querySelector("h1")?.textContent).toContain(landingZenithPt.hero.line1);
    unmount();
    const de = render(<ZenithLanding lang="de" />);
    expect(de.container.querySelector("h1")?.textContent).toContain(landingZenithDe.hero.line1);
  });

  it("every chapter is carried by a sport on the scene stage, and the stage is decorative", () => {
    const { container } = render(<ZenithLanding lang="en" />);
    for (const id of CHAPTERS) expect(container.querySelector(`#${id}`)?.getAttribute("data-zl-scene"), id).toBeTruthy();
    const stage = container.querySelector("[data-zl-stage]");
    const front = container.querySelector("[data-zl-stage-front]");
    expect(stage?.getAttribute("aria-hidden")).toBe("true");
    expect(front?.getAttribute("aria-hidden")).toBe("true");
    expect(stage?.querySelectorAll("[data-zl-layer]").length).toBeGreaterThanOrEqual(8);
    expect(stage?.querySelectorAll(".zl-stage__layer.is-active")).toHaveLength(1);
  });

  it("the journey index links each sport to the chapter it opens", () => {
    render(<ZenithLanding lang="en" />);
    const index = screen.getByRole("list", { name: landingZenithEn.journey.index });
    const links = within(index).getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual([...SPORT_HANDOFFS.map((s) => `#${s.chapter}`), "#start"]);
    expect(within(index).getByText("Mountain biking", { exact: false })).toBeInTheDocument();
    expect(within(index).getByText("Brazilian Jiu-Jitsu", { exact: false })).toBeInTheDocument();
  });

  it("renders no footage while no licence is cleared (H14)", () => {
    const { container } = render(<ZenithLanding lang="en" />);
    expect(container.querySelectorAll("video")).toHaveLength(licenceGate().cleared.length);
  });

  it("labels every device mockup as a product preview", () => {
    const { container } = render(<ZenithLanding lang="en" />);
    const frames = Array.from(container.querySelectorAll("figure[role='img']"));
    expect(frames.length).toBeGreaterThan(5);
    for (const f of frames) expect(f.getAttribute("aria-label")).toMatch(/:/);
  });

  it("recovery demo never shows a score without a source", () => {
    render(<ZenithLanding lang="en" />);
    const recovery = document.getElementById("recovery") as HTMLElement;
    const group = within(recovery).getByRole("group");
    const [, disconnect] = within(group).getAllByRole("button");
    fireEvent.click(disconnect);
    expect(disconnect).toHaveAttribute("aria-pressed", "true");
    expect(within(recovery).queryByText("78")).toBeNull();
  });

  it("map filters dim markers through one attribute on the chapter", () => {
    render(<ZenithLanding lang="en" />);
    const map = document.getElementById("map") as HTMLElement;
    const secret = within(map).getByRole("button", { name: landingZenithEn.map.filters[2] });
    fireEvent.click(secret);
    expect(map.getAttribute("data-zl-map-filter")).toBe("secret");
    fireEvent.click(within(map).getByRole("button", { name: landingZenithEn.map.filters[0] }));
    expect(map.hasAttribute("data-zl-map-filter")).toBe(false);
  });

  it("device showcase tabs are keyboard operable and mount one panel at a time", () => {
    render(<ZenithLanding lang="en" />);
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(5);
    expect(tabs.filter((t) => t.getAttribute("aria-selected") === "true")).toHaveLength(1);
    const panel = screen.getByRole("tabpanel");
    expect(panel.querySelectorAll(".zl-phone").length).toBe(1);
  });

  it("switching showcase tabs swaps to the next screen (static fragments, nothing hydrated)", async () => {
    render(<ZenithLanding lang="en" />);
    const feedTab = screen.getByRole("tab", { name: landingZenithEn.devices.tabs.feed });
    fireEvent.click(feedTab);
    await waitFor(() => expect(feedTab).toHaveAttribute("aria-selected", "true"), { timeout: 3000 });
    const panel = screen.getByRole("tabpanel");
    await waitFor(() => expect(within(panel).getByRole("img", { name: `${landingZenithEn.meta.preview}: ${landingZenithEn.devices.tabs.feed}` })).toBeInTheDocument());
  });

  it("world filmstrip can be paused (WCAG 2.2.2)", () => {
    render(<ZenithLanding lang="en" />);
    const world = document.getElementById("world") as HTMLElement;
    fireEvent.click(within(world).getByRole("button", { name: landingZenithEn.world.pause }));
    expect(world.querySelector(".zl-strip")?.getAttribute("data-paused")).toBe("true");
  });
});
