import { Diamond, Lock, MapPin, Navigation } from "lucide-react";
import type { CSSProperties } from "react";
import type { Lang } from "@/lib/i18n/types";
import type { LandingIntegrationStatus, LandingZenithCopy } from "@/lib/landing/copy-types";
import { screenSrc } from "@/lib/landing/screen-fragments";
import { renderStatic } from "@/lib/landing/static-markup";
import { cn } from "@/lib/utils";
import { MapFilters, NutritionGoals } from "./islands";
import { MapArt } from "./map-art";
import { PhoneFrame, PreviewTag, sceneAttrs, SectionHeader } from "./primitives";
import { TOTAL_CHAPTERS } from "./sections-open";

type Copy = LandingZenithCopy;
const i = (n: number) => ({ ["--zl-i" as string]: n }) as CSSProperties;

/* 06 — Sports Intelligence Map (major moment; filters are a live demo — islands.tsx) ── */
export function MapStory({ copy }: { copy: Copy }) {
  const m = copy.map;
  const kinds = [
    { key: "standard" as const, icon: MapPin, tone: "text-eos-on-surface" },
    { key: "master" as const, icon: Diamond, tone: "text-eos-voltline" },
    { key: "secret" as const, icon: Lock, tone: "text-eos-iris-soft" }
  ];
  return (
    <section id="map" className="relative overflow-hidden" aria-labelledby="zl-map-title" data-zl-map-scope {...sceneAttrs("map")}>
      <div className="relative min-h-[100svh]" data-zl-inview>
        <div className="absolute inset-0" dangerouslySetInnerHTML={{ __html: renderStatic(<MapArt uid="zl-map" />) }} />
        <div className="zl-scrim-map absolute inset-0" />
        <div className="zl-scrim-bottom absolute inset-x-0 bottom-0 h-1/3" />
        <span className="absolute right-8 top-24 hidden sm:block">
          <PreviewTag>{copy.meta.concept}</PreviewTag>
        </span>

        <div className="zl-wrap relative flex min-h-[100svh] flex-col justify-center gap-10 py-28">
          <span className="self-start sm:hidden">
            <PreviewTag>{copy.meta.concept}</PreviewTag>
          </span>
          <SectionHeader index={6} total={TOTAL_CHAPTERS} eyebrow={m.eyebrow} title={m.title} body={m.body} id="zl-map-title" accent="telemetry" />
          <MapFilters label={m.search} filters={m.filters} />
          <ul className="grid max-w-3xl gap-3 sm:grid-cols-3">
            {kinds.map(({ key, icon: Icon, tone }, n) => (
              <li key={key} className="rounded-2xl border border-white/[0.08] bg-eos-floor/80 p-5 backdrop-blur-md" data-zl-reveal style={i(n + 4)}>
                <Icon className={cn("h-5 w-5", tone)} aria-hidden />
                <p className="mt-3 font-semibold">{m.kinds[key].name}</p>
                <p className="mt-1 text-sm text-eos-on-surface-muted">{m.kinds[key].text}</p>
              </li>
            ))}
          </ul>
        </div>

        <div
          role="group"
          className="absolute bottom-8 right-4 hidden w-[20rem] rounded-3xl border border-white/10 bg-eos-floor/85 p-5 shadow-2xl backdrop-blur-xl md:block lg:right-10"
          aria-label={m.sheet.title}
          data-zl-reveal
          style={i(6)}
        >
          <span aria-hidden className="mx-auto mb-4 block h-1 w-10 rounded-full bg-white/20" />
          <p className="zl-mono text-[0.6rem] text-eos-on-surface-subtle">{m.nearMe}</p>
          <p className="mt-2 font-display text-2xl font-bold">{m.sheet.title}</p>
          <p className="text-sm text-eos-on-surface-muted">{m.sheet.meta}</p>
          <div className="mt-4 flex items-center gap-3">
            <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-eos-voltline px-4 text-sm font-semibold text-eos-floor">
              <Navigation className="h-4 w-4" aria-hidden />
              {m.sheet.route}
            </span>
            <span className="text-sm text-eos-on-surface-subtle">{m.sheet.distance}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 07 — Nutrition (goal selector is interactive) ─────────── */
export function NutritionStory({ copy, lang }: { copy: Copy; lang: Lang }) {
  const n = copy.nutrition;
  return (
    <section id="nutrition" className="zl-section" aria-labelledby="zl-nutrition-title" {...sceneAttrs("nutrition")}>
      <div className="zl-wrap grid items-center gap-16 lg:grid-cols-[1fr_1.05fr]">
        <div className="flex flex-col gap-10">
          <SectionHeader index={7} total={TOTAL_CHAPTERS} eyebrow={n.eyebrow} title={n.title} body={n.body} id="zl-nutrition-title" accent="connect" />
          <div data-zl-reveal style={i(3)}>
            <NutritionGoals label={n.eyebrow} goals={n.goals} />
            <p className="zl-mono mt-6 text-[0.6rem] leading-relaxed text-eos-on-surface-subtle">{n.sources}</p>
          </div>
        </div>
        <div className="relative flex justify-center" data-zl-reveal style={i(2)}>
          <div aria-hidden className="absolute inset-0 m-auto h-[70%] w-[70%] rounded-full bg-eos-connect/[0.09] blur-[100px]" />
          <PhoneFrame label={`${copy.meta.preview}: ${n.screen.title}`} width="clamp(15rem, 25vw, 19rem)" glow="var(--eos-connect)" src={screenSrc(lang, "nutrition")} />
          <PreviewTag className="absolute -bottom-6 left-1/2 -translate-x-1/2">{copy.meta.preview}</PreviewTag>
        </div>
      </div>
    </section>
  );
}

/* 08 — Intelligence (six streams converge into one action) ─ */
export function IntelligenceStory({ copy }: { copy: Copy }) {
  const t = copy.intelligence;
  const ys = [70, 150, 230, 310, 390, 470];
  return (
    <section id="intelligence" className="zl-section overflow-hidden" aria-labelledby="zl-intel-title" {...sceneAttrs("intelligence")}>
      <div className="zl-wrap">
        <SectionHeader index={8} total={TOTAL_CHAPTERS} eyebrow={t.eyebrow} title={t.title} body={t.body} id="zl-intel-title" align="center" accent="telemetry" />
        <div className="mt-16 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1fr)]" data-zl-inview>
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            {t.inputs.map((input, n) => (
              <li key={input} className="zl-chip justify-between px-5 py-3" data-zl-reveal style={i(n)}>
                <span className="zl-mono text-[0.6rem] text-eos-on-surface-subtle">{String(n + 1).padStart(2, "0")}</span>
                <span className="font-semibold">{input}</span>
              </li>
            ))}
          </ul>
          <div className="relative mx-auto hidden aspect-[4/3] w-full max-w-md lg:block" aria-hidden>
            <svg viewBox="0 0 400 540" className="h-full w-full">
              {ys.map((y, n) => (
                <path
                  key={y}
                  className="zl-stream stroke-eos-telemetry"
                  d={`M0 ${y} C 140 ${y}, 160 270, 200 270`}
                  fill="none"
                  strokeWidth="1.5"
                  strokeOpacity={0.35 + n * 0.08}
                />
              ))}
              <path className="zl-stream stroke-eos-voltline" d="M200 270 H400" fill="none" strokeWidth="2.5" />
              <circle className="zl-core-ring stroke-eos-telemetry" cx="200" cy="270" r="58" fill="none" strokeWidth="1" />
              <circle className="fill-eos-floor stroke-eos-telemetry" cx="200" cy="270" r="40" strokeWidth="1.5" />
              <circle className="fill-eos-voltline" cx="200" cy="270" r="7" />
            </svg>
          </div>
          <div className="rounded-3xl border border-eos-voltline/30 bg-[var(--zl-card)] p-7 shadow-[0_40px_120px_-60px_var(--eos-voltline-glow)]" data-zl-reveal style={i(3)}>
            <div className="flex items-center justify-between gap-3">
              <p className="zl-mono text-eos-voltline">{t.outputLabel}</p>
              <PreviewTag>{copy.meta.example}</PreviewTag>
            </div>
            <p className="mt-4 font-display text-2xl font-bold leading-tight">{t.outputTitle}</p>
            <p className="mt-3 text-eos-on-surface-muted">{t.outputBody}</p>
            <p className="zl-mono mt-5 text-[0.6rem] text-eos-on-surface-subtle">{t.confidence}</p>
          </div>
        </div>
        <p className="mx-auto mt-12 max-w-2xl text-center text-sm text-eos-on-surface-subtle">{t.footnote}</p>
      </div>
    </section>
  );
}

/* 09 — Ecosystem (text-only statuses; no third-party logos) ─ */
const INTEGRATIONS: { name: string; status: LandingIntegrationStatus }[] = [
  { name: "Strava", status: "live" },
  { name: "Health Connect", status: "android" },
  { name: "Apple HealthKit", status: "development" },
  { name: "Wear OS", status: "development" },
  { name: "Garmin", status: "planned" },
  { name: "WHOOP", status: "planned" },
  { name: "Oura", status: "planned" }
];

const STATUS_TONE: Record<LandingIntegrationStatus, string> = {
  live: "border-eos-voltline/50 text-eos-voltline",
  android: "border-eos-connect/50 text-eos-connect",
  development: "border-eos-telemetry/40 text-eos-telemetry",
  planned: "border-white/15 text-eos-on-surface-subtle"
};

export function EcosystemStory({ copy }: { copy: Copy }) {
  const e = copy.ecosystem;
  return (
    <section id="ecosystem" className="zl-section" aria-labelledby="zl-eco-title" {...sceneAttrs("ecosystem")}>
      <div className="zl-wrap grid items-center gap-16 lg:grid-cols-2">
        <div className="flex flex-col gap-10">
          <SectionHeader index={9} total={TOTAL_CHAPTERS} eyebrow={e.eyebrow} title={e.title} body={e.body} id="zl-eco-title" accent="iris" />
          <ul className="grid gap-2 sm:grid-cols-2">
            {INTEGRATIONS.map((it, n) => (
              <li key={it.name} className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[var(--zl-card)] px-5 py-4" data-zl-reveal style={i(n)}>
                <span className="font-semibold">{it.name}</span>
                <span className={cn("rounded-full border px-3 py-1 text-xs", STATUS_TONE[it.status])}>{e.status[it.status]}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[30rem]" aria-hidden data-zl-reveal>
          <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
            <g className="zl-orbit__ring">
              <circle cx="200" cy="200" r="170" fill="none" className="stroke-white/10" strokeDasharray="2 8" />
            </g>
            <circle cx="200" cy="200" r="118" fill="none" className="stroke-white/[0.08]" />
            <circle cx="200" cy="200" r="66" fill="none" className="stroke-eos-iris/40" />
            {INTEGRATIONS.map((it, n) => {
              const a = (n / INTEGRATIONS.length) * Math.PI * 2 - Math.PI / 2;
              const x = 200 + Math.cos(a) * 170;
              const y = 200 + Math.sin(a) * 170;
              return (
                <g key={it.name}>
                  <path d={`M200 200 L${x} ${y}`} className={cn(it.status === "planned" ? "stroke-white/10" : "stroke-eos-iris/50")} strokeDasharray={it.status === "planned" ? "3 6" : undefined} />
                  <circle cx={x} cy={y} r="7" className={it.status === "live" ? "fill-eos-voltline" : it.status === "planned" ? "fill-white/20" : "fill-eos-iris"} />
                </g>
              );
            })}
            <circle cx="200" cy="200" r="46" className="fill-eos-floor stroke-eos-iris" strokeWidth="1.5" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="zl-display text-2xl">FC</span>
            <span className="zl-mono mt-1 max-w-[7rem] text-[0.5rem] text-eos-on-surface-subtle">{e.coreLabel}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
