"use client";

import { AuthGate } from "@/components/auth-gate";
import { GlassLab } from "@/components/zenith/glass-lab";
import { ModulesCatalog } from "@/components/zenith/modules-catalog";
import { glassContract, FITCONNECT_THEME, STUDIO_THEME, themeStyle } from "@fitconnect/zenith-os";

const liquid = glassContract(2);
const cinematic = glassContract(3);

export default function ZenithOsShowcasePage() {
  return (
    <AuthGate roles={["athlete", "coach", "admin"]}>
      <main
        className="mx-auto w-full max-w-6xl space-y-8 px-4 pb-28 pt-4 lg:max-w-[88rem] lg:pb-10"
        data-testid="zenith-os-showcase"
        data-zenith-screen="zenith-os"
      >
        <header className="space-y-2">
          <p className="eos-label-caps text-eos-voltline">FitConnect powered by Zenith OS</p>
          <h1 className="font-display text-3xl font-bold text-white">Zenith OS</h1>
          <p className="max-w-2xl text-sm text-white/70">
            Experience layer for a host product. This page does not load a 3D runtime and does not show athlete data.
          </p>
        </header>

        <ModulesCatalog />

        <div className="grid gap-4 lg:grid-cols-3">
          <Plate title="Level 1" detail="Tint, blur, and a specular edge. Opaque carbon when blur is unavailable." level="1" />
          <LiquidPlate />
          <section className="rounded-3xl border border-white/10 bg-eos-carbon p-4" data-glass-runtime={cinematic.runtime}>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/50">Level 3</p>
            <h2 className="mt-2 text-lg font-semibold text-white">Cinematic</h2>
            <p className="mt-2 text-sm text-white/70">
              Runtime {cinematic.runtime}. Particles and post-processing stay out of the product shell. Fallback is level {cinematic.fallback}.
            </p>
          </section>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <ThemeSwatch name="FitConnect" style={themeStyle(FITCONNECT_THEME)} accent={FITCONNECT_THEME.accent} />
          <ThemeSwatch name="Studio licensee" style={themeStyle(STUDIO_THEME)} accent={STUDIO_THEME.accent} />
        </div>

        <GlassLab />
      </main>
    </AuthGate>
  );
}

function Plate({ title, detail, level }: { title: string; detail: string; level: "1" | "2" }) {
  return (
    <section className="rounded-3xl p-4" data-zenith-glass={level}>
      <p className="text-xs font-semibold uppercase tracking-wider text-white/50">{title}</p>
      <h2 className="mt-2 text-lg font-semibold text-white">Premium glass</h2>
      <p className="mt-2 text-sm text-white/70">{detail}</p>
    </section>
  );
}

function LiquidPlate() {
  return (
    <section className="relative overflow-hidden rounded-3xl p-4" data-zenith-glass="2" data-displacement={liquid.displacement}>
      <svg className="zenith-liquid-sample pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="zenith-sample" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6C63FF" />
            <stop offset="0.55" stopColor="#070B14" />
            <stop offset="1" stopColor="#C8FF00" />
          </linearGradient>
          <filter id="zenith-liquid" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="4" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={liquid.displacement} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <rect width="100%" height="100%" fill="url(#zenith-sample)" filter="url(#zenith-liquid)" />
      </svg>
      <div className="relative">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Level 2</p>
        <h2 className="mt-2 text-lg font-semibold text-white">Self-displacing gradient</h2>
        <p className="mt-2 text-sm text-white/80">
          This card displaces its own gradient by {liquid.displacement}px. That is not backdrop refraction. The glass test lab below displaces each backdrop file instead.
        </p>
      </div>
    </section>
  );
}

function ThemeSwatch({
  name,
  style,
  accent
}: {
  name: string;
  style: Record<string, string>;
  accent: string;
}) {
  return (
    <section className="rounded-3xl border border-white/10 p-4" style={{ ...style, background: "var(--zenith-floor)", color: "white" }}>
      <p className="text-xs uppercase tracking-wider text-white/50">{name}</p>
      <p className="mt-3 font-mono text-sm" style={{ color: "var(--zenith-accent)" }}>
        {accent}
      </p>
    </section>
  );
}
