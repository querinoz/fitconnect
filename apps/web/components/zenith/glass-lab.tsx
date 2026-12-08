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
        <p className="eos-label-caps text-eos-voltline">Reference 3 · glass</p>
        <h2 id="zenith-glass-lab-title" className="font-display text-2xl font-bold text-white">
          Glass test lab
        </h2>
        <p className="max-w-3xl text-sm text-white/70">
          The same plate sits on five backdrops. Level 2 displaces that backdrop file with feImage. It is experimental:
          not every browser samples feImage, and a blur or a self-distorting gradient is not refraction of the page.
        </p>
      </header>

      <BlurVsLiquidCompare />

      <div className="space-y-8">
        {GLASS_LAB_BACKDROPS.map((backdrop) => (
          <BackdropRow key={backdrop.id} label={backdrop.label} src={backdrop.src} />
        ))}
      </div>
    </section>
  );
}

/** Explicit side-by-side: frosting a layer ≠ sampling/displacing the backdrop file. */
function BlurVsLiquidCompare() {
  const compareSrc = GLASS_LAB_BACKDROPS[1].src;
  const rawId = useId().replace(/:/g, "");
  const filterId = `zenith-lab-compare-${rawId}`;

  return (
    <aside
      className="eos-surface-plate space-y-3 p-4"
      data-testid="glass-lab-blur-vs-liquid"
      aria-label="Blur versus liquid glass comparison"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-eos-voltline">
            Blur ≠ liquid
          </p>
          <p className="mt-1 max-w-2xl text-sm text-white/70">
            Left: CSS backdrop-filter frost. Right: EXPERIMENTAL feImage of the same backdrop URL + displacement.
            Neither is live page refraction. Read labels on each plate — blur softens; L2 warps a sampled file.
          </p>
          <p
            data-testid="glass-lab-clarity-note"
            className="mt-2 max-w-2xl text-xs leading-relaxed text-white/55"
          >
            Legibility note: Level 1 keeps text readable over frost. Level 2 is a material demo only — do not place
            critical copy on displaced plates. This is not true liquid glass.
          </p>
          <p
            data-testid="glass-lab-missing-liquid"
            className="mt-2 inline-flex max-w-2xl rounded-full border border-eos-alert/40 bg-eos-alert/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#FF8A9A]"
          >
            Missing — true liquid / live page refraction (blocked: no Three/postprocessing in apps/web)
          </p>
        </div>
        <span
          data-testid="glass-lab-experimental-badge"
          className="rounded-full border border-[#B8B4FF]/40 bg-eos-iris/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#B8B4FF]"
        >
          Experimental
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <figure className="relative h-44 overflow-hidden rounded-2xl border border-white/10">
          <img src={compareSrc} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <BlurPlate />
          <figcaption className="relative px-3 pt-3 text-xs font-semibold uppercase tracking-wider text-white">
            CSS blur — frost only
          </figcaption>
          <p
            data-testid="glass-lab-blur-annotation"
            className="pointer-events-none absolute inset-x-2 bottom-2 rounded bg-black/50 px-1.5 py-1 text-[10px] leading-snug text-white/90"
          >
            Softens pixels under the plate. Does not bend the image.
          </p>
        </figure>
        <figure className="relative h-44 overflow-hidden rounded-2xl border border-white/10">
          <img src={compareSrc} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <LevelTwoPlate src={compareSrc} filterId={filterId} prominent />
          <figcaption className="relative px-3 pt-3 text-xs font-semibold uppercase tracking-wider text-white">
            Level 2 — feImage sample
          </figcaption>
        </figure>
      </div>
    </aside>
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

function LevelTwoPlate({
  src,
  filterId,
  prominent = false,
}: {
  src: string;
  filterId: string;
  prominent?: boolean;
}) {
  return (
    <div
      data-glass-mode="level-2"
      data-glass-experimental="true"
      className={
        prominent
          ? "zenith-glass-lab__l2 absolute inset-x-2 bottom-2 top-9 overflow-hidden rounded-xl"
          : "zenith-glass-lab__l2 absolute inset-x-3 bottom-3 top-10 overflow-hidden rounded-xl"
      }
    >
      <svg className="h-full w-full" aria-hidden="true" focusable="false">
        <filter id={filterId} x="-25%" y="-25%" width="150%" height="150%">
          <feImage href={src} xlinkHref={src} preserveAspectRatio="xMidYMid slice" result="backdrop" />
          <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="3" seed="3" result="noise" />
          <feDisplacementMap in="backdrop" in2="noise" scale="28" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${filterId})`} />
      </svg>
      <div className="zenith-glass-lab__l2-rim" aria-hidden="true" />
      <p
        data-testid="glass-lab-level-2-label"
        className="pointer-events-none absolute inset-x-2 bottom-2 rounded bg-black/55 px-1.5 py-1 text-[10px] leading-snug text-white/95"
      >
        EXPERIMENTAL — feImage of this backdrop URL + displacement. Not live page refraction. Blur ≠ liquid.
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
