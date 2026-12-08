"use client";

import { useId } from "react";

export const GLASS_LAB_BACKDROPS = [
  { id: "interior", label: "Light interior", src: "/zenith-glass/light-interior.svg" },
  { id: "sport", label: "Dark sport", src: "/zenith-glass/dark-sport.svg" },
  { id: "map", label: "Map", src: "/zenith-glass/map.svg" },
  { id: "chart", label: "Chart", src: "/zenith-glass/chart.svg" },
  { id: "motion", label: "Video motion", src: "/zenith-glass/motion.svg" }
] as const;

const MODES = [
  { id: "blur", title: "CSS blur" },
  { id: "level-1", title: "Level 1" },
  { id: "level-2", title: "Level 2 (experimental)" },
  { id: "opaque", title: "Opaque" }
] as const;

export function GlassLab() {
  return (
    <section className="space-y-4" data-testid="zenith-glass-lab" aria-labelledby="zenith-glass-lab-title">
      <header className="space-y-2">
        <h2 id="zenith-glass-lab-title" className="font-display text-2xl font-bold text-white">
          Glass test lab
        </h2>
        <p className="max-w-3xl text-sm text-white/70">
          The same plate sits on five backdrops. Level 2 displaces that backdrop file with feImage. It is experimental:
          not every browser samples feImage, and a blur or a self-distorting gradient is not refraction of the page.
        </p>
      </header>
      <div className="space-y-8">
        {GLASS_LAB_BACKDROPS.map((backdrop) => (
          <BackdropRow key={backdrop.id} label={backdrop.label} src={backdrop.src} />
        ))}
      </div>
    </section>
  );
}

function BackdropRow({ label, src }: { label: string; src: string }) {
  const rawId = useId().replace(/:/g, "");
  const filterId = `zenith-lab-${rawId}`;

  return (
    <section className="space-y-3" data-testid="glass-lab-backdrop" data-backdrop-src={src} aria-label={label}>
      <h3 className="text-sm font-semibold uppercase tracking-wider text-eos-voltline">{label}</h3>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {MODES.map((mode) => (
          <figure key={mode.id} className="relative h-40 overflow-hidden rounded-2xl border border-white/10">
            <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
            {mode.id === "blur" ? <BlurPlate /> : null}
            {mode.id === "level-1" ? <LevelOnePlate /> : null}
            {mode.id === "level-2" ? <LevelTwoPlate src={src} filterId={filterId} /> : null}
            {mode.id === "opaque" ? <OpaquePlate /> : null}
            <figcaption className="relative px-3 pt-3 text-xs font-semibold uppercase tracking-wider text-white">
              {mode.title}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function BlurPlate() {
  return (
    <div
      data-glass-mode="blur"
      className="absolute inset-x-3 bottom-3 top-10 rounded-xl border border-white/15 bg-white/10 backdrop-blur-md"
    />
  );
}

function LevelOnePlate() {
  return (
    <div
      data-glass-mode="level-1"
      className="zenith-glass-lab__l1 absolute inset-x-3 bottom-3 top-10 rounded-xl"
    />
  );
}

function LevelTwoPlate({ src, filterId }: { src: string; filterId: string }) {
  return (
    <div data-glass-mode="level-2" className="absolute inset-x-3 bottom-3 top-10 overflow-hidden rounded-xl">
      <svg className="h-full w-full" aria-hidden="true" focusable="false">
        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
          <feImage href={src} xlinkHref={src} preserveAspectRatio="xMidYMid slice" result="backdrop" />
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="3" result="noise" />
          <feDisplacementMap in="backdrop" in2="noise" scale="14" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${filterId})`} />
      </svg>
      <p
        data-testid="glass-lab-level-2-label"
        className="pointer-events-none absolute inset-x-2 bottom-2 rounded bg-black/45 px-1.5 py-1 text-[10px] leading-snug text-white/90"
      >
        Experimental level 2 — feImage of this backdrop file, not live page refraction.
      </p>
    </div>
  );
}

function OpaquePlate() {
  return (
    <div
      data-glass-mode="opaque"
      className="absolute inset-x-3 bottom-3 top-10 rounded-xl border border-white/10 bg-eos-floor"
    />
  );
}
