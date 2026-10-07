import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  INTRO_MS,
  INTRO_STORAGE_KEY,
  introBootstrapScript,
  isInstalledPwa,
  markIntroSeen,
  shouldPlayIntroSplash,
  shouldUseSmoothScroll
} from "./startup-gates";

function mockMatchMedia(matches: (query: string) => boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches: matches(query),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false
    }))
  );
}

describe("startup gates", () => {
  beforeEach(() => {
    localStorage.clear();
    mockMatchMedia((query) => query.includes("prefers-reduced-motion") && false);
    Object.defineProperty(window.navigator, "standalone", {
      configurable: true,
      value: undefined
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("keeps the intro duration at 3.2s", () => {
    expect(INTRO_MS).toBe(3200);
  });

  it("drops smooth scroll on app routes and keeps it on marketing", () => {
    expect(shouldUseSmoothScroll("/dashboard")).toBe(false);
    expect(shouldUseSmoothScroll("/train")).toBe(false);
    expect(shouldUseSmoothScroll("/nutrition/meals")).toBe(false);
    expect(shouldUseSmoothScroll("/")).toBe(true);
    expect(shouldUseSmoothScroll("/community")).toBe(true);
    expect(shouldUseSmoothScroll("/signin")).toBe(true);
    expect(shouldUseSmoothScroll(null)).toBe(false);
  });

  it("plays the intro until it is marked seen", () => {
    expect(shouldPlayIntroSplash("/signin")).toBe(true);
    expect(localStorage.getItem(INTRO_STORAGE_KEY)).toBeNull();
    markIntroSeen();
    expect(localStorage.getItem(INTRO_STORAGE_KEY)).toBe("1");
    expect(shouldPlayIntroSplash("/dashboard")).toBe(false);
  });

  it("plays the intro when a pending token was wiped or left unfinished", () => {
    localStorage.setItem(INTRO_STORAGE_KEY, "pending:1:abc");
    expect(shouldPlayIntroSplash("/signin")).toBe(true);
  });

  it("boots the sign-in splash before the client bundle", () => {
    const source = introBootstrapScript();
    expect(source).toContain('path!=="/signin"');
    expect(source).toContain(INTRO_STORAGE_KEY);
    expect(source).toContain(String(INTRO_MS));
    expect(source).toContain("fc-intro-splash");
  });

  it("skips the intro on the landing, ios, reduced motion and an installed PWA", () => {
    expect(shouldPlayIntroSplash("/")).toBe(false);
    expect(shouldPlayIntroSplash("/landing/pt")).toBe(false);
    expect(shouldPlayIntroSplash("/ios")).toBe(false);
    localStorage.setItem("fitconnect:motion", "reduced");
    expect(shouldPlayIntroSplash("/signin")).toBe(false);
    localStorage.removeItem("fitconnect:motion");
    mockMatchMedia((query) => query.includes("display-mode: standalone"));
    expect(isInstalledPwa()).toBe(true);
    expect(shouldPlayIntroSplash("/signin")).toBe(false);
    expect(localStorage.getItem(INTRO_STORAGE_KEY)).toBeNull();
  });
});
