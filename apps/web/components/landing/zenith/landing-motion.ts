"use client";

import { useEffect, type RefObject } from "react";
import { shouldReduceMotion } from "@/lib/motion/should-reduce-motion";

/**
 * Landing motion engine — deliberately tiny (no GSAP on `/`).
 * - `[data-zl-reveal]` / `[data-zl-inview]` get `.is-in` once they enter the viewport.
 * - `[data-zl-scrub="sticky"|"pass"]` get `--zl-p` (0 → 1) from scroll position.
 * - The scene stage (one athlete, many sports) is driven by `scene-engine.ts`, which also runs
 *   under reduced motion — it swaps scenes without animating them.
 * - `[data-zl-tilt]` follows the pointer; `[data-zl-magnetic]` pulls toward the pointer.
 * Everything writes CSS variables / attributes directly — no React state per frame.
 * Under reduced motion nothing is armed, so the page stays fully static and readable.
 */

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function useLandingMotion(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || shouldReduceMotion()) return;
    // Old browsers / test DOMs without observers keep the fully static page.
    if (typeof IntersectionObserver === "undefined" || typeof MutationObserver === "undefined") return;

    const cleanups: (() => void)[] = [];

    // 1 — reveal / in-view. The observer decides, so arming never reads layout: nodes already in view are
    // revealed straight away and never hidden; nodes below the fold are marked pending (hidden) until they
    // enter. Sections outside the viewport therefore stay skipped (content-visibility) until the reader arrives.
    root.classList.add("zl-armed");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            el.classList.add("is-in");
            el.removeAttribute("data-zl-pending");
            io.unobserve(el);
          } else if (!el.classList.contains("is-in")) {
            el.setAttribute("data-zl-pending", "");
          }
        }
      },
      { threshold: 0 }
    );
    const watch = (node: HTMLElement) => {
      if (!node.classList.contains("is-in")) io.observe(node);
    };
    root.querySelectorAll<HTMLElement>("[data-zl-reveal], [data-zl-inview]").forEach(watch);
    cleanups.push(() => io.disconnect());

    // Locale switches (or any re-render) can replace nodes — watch new ones too, never leave them hidden.
    const mo = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((added) => {
          if (!(added instanceof HTMLElement)) return;
          if (added.matches("[data-zl-reveal], [data-zl-inview]")) watch(added);
          added.querySelectorAll<HTMLElement>("[data-zl-reveal], [data-zl-inview]").forEach(watch);
        });
      }
    });
    mo.observe(root, { childList: true, subtree: true });
    cleanups.push(() => mo.disconnect());

    // Looping decoration only runs while its section is on screen (CSS pauses it elsewhere).
    const liveIo = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) (entry.target as HTMLElement).classList.toggle("zl-live", entry.isIntersecting);
      },
      { rootMargin: "10% 0px 10% 0px" }
    );
    root.querySelectorAll<HTMLElement>("main > section, footer").forEach((s) => liveIo.observe(s));
    cleanups.push(() => liveIo.disconnect());

    // 2 — scroll-driven progress, computed only for scenes near the viewport; all reads happen before writes.
    const scrubs = Array.from(root.querySelectorAll<HTMLElement>("[data-zl-scrub]"));
    const near = new Set<Element>();
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const writes: [HTMLElement, string][] = [];
      for (const node of scrubs) {
        if (!near.has(node)) continue;
        const rect = node.getBoundingClientRect();
        const p =
          node.dataset.zlScrub === "sticky"
            ? clamp01(-rect.top / Math.max(1, rect.height - vh))
            : clamp01((vh - rect.top) / (vh + rect.height * 0.6));
        writes.push([node, p.toFixed(4)]);
      }
      for (const [node, value] of writes) node.style.setProperty("--zl-p", value);
    };

    const onScroll = () => {
      if (!frame && near.size) frame = requestAnimationFrame(update);
    };
    const nearIo = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) near.add(entry.target);
          else near.delete(entry.target);
        }
        onScroll();
      },
      { rootMargin: "100% 0px 100% 0px" }
    );
    scrubs.forEach((n) => nearIo.observe(n));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    cleanups.push(() => {
      nearIo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    });

    // 3 — pointer: tilt + magnetic (fine pointers only)
    if (window.matchMedia("(pointer: fine)").matches) {
      const tilts = Array.from(root.querySelectorAll<HTMLElement>("[data-zl-tilt]"));
      let tiltFrame = 0;
      let px = 0;
      let py = 0;
      const applyTilt = () => {
        tiltFrame = 0;
        for (const t of tilts) {
          t.style.setProperty("--zl-ry", `${(px * 8).toFixed(2)}deg`);
          t.style.setProperty("--zl-rx", `${(-py * 6).toFixed(2)}deg`);
        }
      };
      const onMove = (e: PointerEvent) => {
        px = e.clientX / window.innerWidth - 0.5;
        py = e.clientY / window.innerHeight - 0.5;
        if (!tiltFrame) tiltFrame = requestAnimationFrame(applyTilt);
      };
      if (tilts.length) {
        window.addEventListener("pointermove", onMove, { passive: true });
        cleanups.push(() => {
          window.removeEventListener("pointermove", onMove);
          if (tiltFrame) cancelAnimationFrame(tiltFrame);
        });
      }

      for (const btn of Array.from(root.querySelectorAll<HTMLElement>("[data-zl-magnetic]"))) {
        const move = (e: PointerEvent) => {
          const r = btn.getBoundingClientRect();
          const dx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 10;
          const dy = ((e.clientY - (r.top + r.height / 2)) / r.height) * 8;
          btn.style.setProperty("--mx", `${Math.max(-6, Math.min(6, dx)).toFixed(1)}px`);
          btn.style.setProperty("--my", `${Math.max(-5, Math.min(5, dy)).toFixed(1)}px`);
        };
        const leave = () => {
          btn.style.setProperty("--mx", "0px");
          btn.style.setProperty("--my", "0px");
        };
        btn.addEventListener("pointermove", move);
        btn.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          btn.removeEventListener("pointermove", move);
          btn.removeEventListener("pointerleave", leave);
        });
      }
    }

    return () => {
      for (const fn of cleanups) fn();
      root.classList.remove("zl-armed");
    };
  }, [rootRef]);
}
