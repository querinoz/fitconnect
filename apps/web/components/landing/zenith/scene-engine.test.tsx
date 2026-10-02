import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { landingZenithEn } from "@/lib/landing/copy-en";
import { applyVideo, pickSource, startSceneEngine } from "./scene-engine";
import { SceneStage, SceneThread } from "./scene-stage";

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;
let observers: { cb: Callback; targets: Element[] }[] = [];

class FakeIO {
  targets: Element[] = [];
  constructor(public cb: Callback) {
    observers.push(this);
  }
  observe(el: Element) {
    this.targets.push(el);
  }
  unobserve() {}
  disconnect() {}
}

function page() {
  return render(
    <div className="zl-root">
      <SceneStage />
      <main>
        <section id="top" data-zl-scene="run" data-zl-arc="0" />
        <section id="recovery" data-zl-scene="swim" data-zl-arc="1" />
        <section id="intelligence" data-zl-scene="mtb" data-zl-arc="2" />
      </main>
      <SceneThread copy={landingZenithEn} />
    </div>
  );
}

function enter(id: string) {
  const el = document.getElementById(id) as Element;
  for (const o of observers) if (o.targets.includes(el)) o.cb([{ target: el, isIntersecting: true }]);
}

describe("scene engine — one stage, one thread", () => {
  beforeEach(() => {
    observers = [];
    vi.stubGlobal("IntersectionObserver", FakeIO);
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("hands the stage over when a chapter reaches the middle of the screen", () => {
    const { container } = page();
    const root = container.querySelector(".zl-root") as HTMLElement;
    const stop = startSceneEngine(root, { motion: true });
    const stage = root.querySelector("[data-zl-stage]") as HTMLElement;
    const front = root.querySelector("[data-zl-stage-front]") as HTMLElement;

    enter("recovery");
    expect(stage.dataset.scene).toBe("swim");
    expect(stage.dataset.chapter).toBe("recovery");
    expect(front.dataset.chapter).toBe("recovery");
    expect(root.querySelector('[data-zl-layer="swim"]')?.classList.contains("is-active")).toBe(true);
    expect(root.querySelector('[data-zl-layer="run"]')?.classList.contains("is-leaving")).toBe(true);
    expect(root.querySelector('[data-zl-thread="swim"]')?.classList.contains("is-active")).toBe(true);
    expect(root.querySelector('[data-zl-thread="run"]')?.classList.contains("is-leaving")).toBe(true);
    expect(root.querySelector('[data-zl-hud="swim"]')?.classList.contains("is-active")).toBe(true);
    expect(root.querySelector('[data-zl-arc-label="1"]')?.classList.contains("is-active")).toBe(true);
    expect(root.querySelector('[data-zl-arc-label="0"]')?.classList.contains("is-active")).toBe(false);
    expect(root.querySelectorAll(".zl-stage__layer.is-active")).toHaveLength(1);

    vi.advanceTimersByTime(2000);
    expect(root.querySelectorAll(".is-leaving")).toHaveLength(0);

    enter("intelligence");
    expect(stage.dataset.scene).toBe("mtb");
    expect(root.querySelector('[data-zl-arc-label="2"]')?.classList.contains("is-active")).toBe(true);
    stop();
  });

  it("re-entering the same sport only updates the chapter", () => {
    const { container } = page();
    const root = container.querySelector(".zl-root") as HTMLElement;
    const stop = startSceneEngine(root, { motion: false });
    enter("top");
    const stage = root.querySelector("[data-zl-stage]") as HTMLElement;
    expect(stage.dataset.scene).toBe("run");
    expect(root.querySelectorAll(".is-leaving")).toHaveLength(0);
    stop();
  });

  it("Sport World: scrolling through the chapter drives the stage through the cycle into the summit", () => {
    const { container } = render(
      <div className="zl-root">
        <SceneStage />
        <main>
          <section id="devices" data-zl-scene="summit" data-zl-arc="3" />
          <section id="world" data-zl-scene="summit" data-zl-arc="3" data-zl-world-cycle>
            <p>
              <span data-zl-word="football">Strike</span>
              <span data-zl-word="summit">FitConnect™</span>
            </p>
          </section>
        </main>
        <SceneThread copy={landingZenithEn} />
      </div>
    );
    const root = container.querySelector(".zl-root") as HTMLElement;
    const world = document.getElementById("world") as HTMLElement;
    let top = 700;
    world.getBoundingClientRect = () => ({ top, bottom: top + 1200, height: 1200, left: 0, right: 0, width: 0, x: 0, y: top, toJSON() {} }) as DOMRect;
    vi.stubGlobal("innerHeight", 1000);
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => window.setTimeout(() => cb(0), 16));
    const stop = startSceneEngine(root, { motion: true });
    const stage = root.querySelector("[data-zl-stage]") as HTMLElement;
    // the chapter comes near: every sport's art is attached before the climax
    for (const o of observers) if (o.targets.includes(world) && o.targets.length === 1) o.cb([{ target: world, isIntersecting: true }]);
    const imgs = Array.from(stage.querySelectorAll("img[data-src]"));
    expect(imgs.every((img) => img.getAttribute("src"))).toBe(true);
    const seen = new Set<string>();
    for (top = 700; top > -400; top -= 20) {
      window.dispatchEvent(new Event("scroll"));
      vi.advanceTimersByTime(20);
      seen.add(stage.dataset.scene ?? "");
    }
    expect(seen.size).toBeGreaterThanOrEqual(8);
    expect(stage.dataset.scene).toBe("summit");
    expect(stage.dataset.chapter).toBe("world");
    expect(root.querySelector('[data-zl-word="summit"]')?.classList.contains("is-active")).toBe(true);
    stop();
  });

  it("reduced motion: no World cycle, the chapter keeps its resting scene", () => {
    const { container } = render(
      <div className="zl-root">
        <SceneStage />
        <main>
          <section id="top" data-zl-scene="run" data-zl-arc="0" />
          <section id="world" data-zl-scene="summit" data-zl-arc="3" data-zl-world-cycle />
        </main>
      </div>
    );
    const root = container.querySelector(".zl-root") as HTMLElement;
    const stop = startSceneEngine(root, { motion: false });
    enter("world");
    expect((root.querySelector("[data-zl-stage]") as HTMLElement).dataset.scene).toBe("summit");
    expect(observers.some((o) => o.targets.length === 1 && o.targets[0].id === "world")).toBe(false);
    stop();
  });

  it("is a no-op without IntersectionObserver (static page)", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = page();
    const root = container.querySelector(".zl-root") as HTMLElement;
    expect(() => startSceneEngine(root, { motion: true })()).not.toThrow();
  });
});

describe("applyVideo", () => {
  function video() {
    const v = document.createElement("video");
    v.setAttribute("data-desktop-mp4", "/zenith/landing/video/run-1920.mp4");
    v.setAttribute("data-mobile-mp4", "/zenith/landing/video/run-720x1280.mp4");
    v.play = vi.fn(() => Promise.resolve());
    v.pause = vi.fn();
    v.load = vi.fn();
    return v;
  }

  it("attaches the source only when playing or warming, and detaches it on unload", () => {
    const v = video();
    applyVideo(v, "hold");
    expect(v.hasAttribute("src")).toBe(false);
    applyVideo(v, "warm");
    expect(v.getAttribute("src")).toBe("/zenith/landing/video/run-1920.mp4");
    expect(v.play).not.toHaveBeenCalled();
    applyVideo(v, "play");
    expect(v.play).toHaveBeenCalledTimes(1);
    applyVideo(v, "unload");
    expect(v.hasAttribute("src")).toBe(false);
    expect(v.load).toHaveBeenCalled();
    expect(v.preload).toBe("none");
  });

  it("phones get the dedicated mobile crop; WebM only where VP9 plays", () => {
    const original = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes("max-width"), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
    try {
      const v = video();
      v.setAttribute("data-mobile-webm", "/zenith/landing/video/run-720x1280.webm");
      v.setAttribute("data-poster-mobile", "/zenith/landing/video/run-720x1280.avif");
      v.canPlayType = () => "";
      expect(pickSource(v)).toEqual({ src: "/zenith/landing/video/run-720x1280.mp4", poster: "/zenith/landing/video/run-720x1280.avif" });
      v.canPlayType = () => "probably";
      expect(pickSource(v).src).toBe("/zenith/landing/video/run-720x1280.webm");
    } finally {
      window.matchMedia = original;
    }
  });
});
