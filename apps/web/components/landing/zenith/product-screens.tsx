"use no memo";

import {
  Activity,
  BarChart3,
  Bell,
  BrainCircuit,
  ChevronDown,
  ChevronsUp,
  Home,
  Droplets,
  LocateFixed,
  MapPin,
  Map as MapIcon,
  MoreHorizontal,
  Navigation,
  Play,
  Plus,
  Search,
  SlidersHorizontal,
  Medal,
  Trophy,
  User
} from "lucide-react";
import type { ReactNode } from "react";
import type { LandingScreenId, LandingZenithCopy } from "@/lib/landing/copy-types";
import { cn } from "@/lib/utils";
import { MapArt } from "./map-art";

/**
 * Product-preview replicas of the real FitConnect screens (Feed, Map, Train, Ascend, Nutrition).
 * Authored at 390 px and scaled by the device frame (`.zl-screen` uses container units).
 * Content is example data derived from the real UI and is always labelled as a preview.
 * Hook-free ("use no memo"): the landing serializes these to static markup (never hydrated).
 */

type Copy = LandingZenithCopy;

function StatusBar() {
  return (
    <div className="flex items-center justify-between px-[1.6em] pb-[0.4em] pt-[0.9em] text-[0.85em] font-semibold text-eos-on-surface">
      <span>9:41</span>
      <span className="flex items-center gap-[0.35em]" aria-hidden>
        <span className="flex items-end gap-[0.12em]">
          {[0.35, 0.55, 0.75, 1].map((h) => (
            <span key={h} className="w-[0.22em] rounded-sm bg-eos-on-surface" style={{ height: `${h * 0.8}em` }} />
          ))}
        </span>
        <span className="relative h-[0.75em] w-[1.5em] rounded-[0.2em] border border-eos-on-surface/70">
          <span className="absolute inset-[0.12em] right-[0.4em] rounded-[0.08em] bg-eos-on-surface" />
        </span>
      </span>
    </div>
  );
}

export function Dock({ active }: { active: "feed" | "map" | "train" | "ascend" | "profile" }) {
  const item = (id: typeof active, label: string, icon: ReactNode) => (
    <span className={cn("flex flex-col items-center gap-[0.2em] text-[0.62em]", active === id ? "text-eos-voltline" : "text-eos-on-surface-subtle")}>
      {icon}
      {label}
    </span>
  );
  return (
    <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/[0.06] bg-eos-floor/95 px-[1.2em] pb-[1.3em] pt-[0.7em]">
      <div className="grid grid-cols-5 items-end">
        {item("feed", "Feed", <Home className="h-[1.5em] w-[1.5em]" aria-hidden />)}
        {item("map", "Map", <MapIcon className="h-[1.5em] w-[1.5em]" aria-hidden />)}
        <span className="flex justify-center">
          <span className="-mt-[2.2em] flex h-[4.1em] w-[4.1em] flex-col items-center justify-center rounded-full bg-eos-voltline text-[0.62em] font-bold text-eos-floor shadow-[0_0_2.5em_-0.4em_var(--eos-voltline-glow)]">
            <ChevronsUp className="h-[1.6em] w-[1.6em]" aria-hidden />
            TRAIN
          </span>
        </span>
        {item("ascend", "Ascend", <Trophy className="h-[1.5em] w-[1.5em]" aria-hidden />)}
        {item("profile", "Profile", <User className="h-[1.5em] w-[1.5em]" aria-hidden />)}
      </div>
    </div>
  );
}

function Ring({ value, fraction, label, tone = "voltline", size = 4.2 }: { value: string; fraction: number | null; label?: string; tone?: "voltline" | "telemetry" | "connect"; size?: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const color = tone === "voltline" ? "text-eos-voltline" : tone === "telemetry" ? "text-eos-telemetry" : "text-eos-connect";
  return (
    <span className="flex flex-col items-center gap-[0.35em]">
      <span className="relative" style={{ width: `${size}em`, height: `${size}em` }}>
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={r} className="stroke-white/10" strokeWidth="8" fill="none" strokeDasharray={fraction == null ? "2 6" : undefined} />
          {fraction != null ? (
            <circle cx="50" cy="50" r={r} className={cn("stroke-current", color)} strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - fraction)} />
          ) : null}
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-display text-[0.95em] font-bold tabular-nums">{value}</span>
      </span>
      {label ? <span className="text-[0.62em] text-eos-on-surface-subtle">{label}</span> : null}
    </span>
  );
}

function Bars({ values, className }: { values: number[]; className?: string }) {
  return (
    <span className={cn("flex h-[2.4em] items-end gap-[0.18em]", className)} aria-hidden>
      {values.map((v, i) => (
        <span key={i} className="w-[0.3em] rounded-sm bg-eos-voltline" style={{ height: `${v * 100}%`, opacity: 0.35 + v * 0.65 }} />
      ))}
    </span>
  );
}

function Header({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between px-[1.3em] pb-[0.9em] pt-[0.5em]">
      <span className="font-display text-[1.45em] font-extrabold uppercase tracking-tight">{title}</span>
      <span className="flex items-center gap-[0.9em] text-eos-on-surface-muted">{right}</span>
    </div>
  );
}

export function FeedScreen({ copy }: { copy: Copy }) {
  const s = copy.feed.screen;
  return (
    <div className="zl-screen relative h-full text-eos-on-surface">
      <StatusBar />
      <Header title={s.title} right={<Bell className="h-[1.3em] w-[1.3em]" aria-hidden />} />
      <div className="px-[1.3em]">
        <p className="zl-s-label mb-[0.7em]">{s.stories}</p>
        <div className="flex gap-[1em]">
          <span className="flex flex-col items-center gap-[0.35em] text-[0.7em] text-eos-on-surface-muted">
            <span className="flex h-[4.4em] w-[4.4em] items-center justify-center rounded-full border border-white/15">
              <Plus className="h-[1.6em] w-[1.6em]" aria-hidden />
            </span>
            {s.addStory}
          </span>
          <span className="flex flex-col items-center gap-[0.35em] text-[0.7em] text-eos-on-surface-muted">
            <span className="flex h-[4.4em] w-[4.4em] items-center justify-center rounded-full border-2 border-eos-voltline p-[0.2em]">
              <span className="flex h-full w-full items-center justify-center rounded-full bg-eos-surface-container-high font-bold text-eos-on-surface">
                <User className="h-[1.5em] w-[1.5em]" aria-hidden />
              </span>
            </span>
            {s.you}
          </span>
        </div>
        <div className="zl-s-card zl-feed-next mt-[1.2em] p-[1.1em]">
          <p className="zl-s-label">{s.nextAction}</p>
          <div className="mt-[0.5em] flex items-start justify-between gap-[0.8em]">
            <div>
              <p className="font-display text-[1.3em] font-bold leading-tight">{s.workout}</p>
              <p className="mt-[0.3em] text-[0.8em] text-eos-on-surface-muted">{s.workoutMeta}</p>
            </div>
            <Bars values={[0.3, 0.5, 0.9, 0.6, 1]} />
          </div>
          <span className="zl-s-cta mt-[0.9em] flex items-center justify-center gap-[0.4em] py-[0.75em] text-[0.9em]">
            <Play className="h-[1em] w-[1em] fill-current" aria-hidden />
            {s.start}
          </span>
        </div>
        <div className="zl-s-card mt-[0.9em] p-[1.1em]">
          <div className="flex items-center gap-[0.7em]">
            <span className="flex h-[2.4em] w-[2.4em] items-center justify-center rounded-full bg-eos-surface-container-high">
              <User className="h-[1.2em] w-[1.2em]" aria-hidden />
            </span>
            <span>
              <span className="block text-[0.85em] font-semibold">{s.postTitle}</span>
              <span className="block text-[0.7em] text-eos-on-surface-subtle">{s.postMeta}</span>
            </span>
          </div>
          <p className="mt-[0.7em] text-[0.82em] text-eos-on-surface-muted">{s.postBody}</p>
          <div className="mt-[0.8em] h-[5.2em] overflow-hidden rounded-[0.8em] bg-eos-surface-container">
            <svg viewBox="0 0 300 80" className="h-full w-full" preserveAspectRatio="none" aria-hidden>
              <path d="M0 60 C 40 55 60 30 90 34 S 150 58 180 40 S 240 12 300 20" fill="none" className="stroke-eos-voltline" strokeWidth="2.5" />
              <path d="M0 60 C 40 55 60 30 90 34 S 150 58 180 40 S 240 12 300 20 L300 80 L0 80 Z" className="fill-eos-voltline/10" />
            </svg>
          </div>
        </div>
      </div>
      <Dock active="feed" />
    </div>
  );
}

export function TrainScreen({ copy, readiness = 0.78 }: { copy: Copy; readiness?: number }) {
  const s = copy.train.screen;
  return (
    <div className="zl-screen relative h-full text-eos-on-surface">
      <StatusBar />
      <Header title={s.title} right={<SlidersHorizontal className="h-[1.3em] w-[1.3em]" aria-hidden />} />
      <div className="space-y-[0.8em] px-[1.3em]">
        <div className="flex items-center gap-[0.9em]">
          <span className="flex h-[3.2em] w-[3.2em] items-center justify-center rounded-full border-2 border-eos-voltline text-eos-voltline">
            <Activity className="h-[1.4em] w-[1.4em]" aria-hidden />
          </span>
          <span className="flex-1">
            <span className="zl-s-label block">{s.selectedSport}</span>
            <span className="flex items-center gap-[0.3em] font-display text-[1.25em] font-bold">
              {s.sport}
              <ChevronDown className="h-[0.8em] w-[0.8em]" aria-hidden />
            </span>
          </span>
          <span className="rounded-full border border-white/15 px-[0.8em] py-[0.35em] text-[0.7em]">{s.changeSport}</span>
        </div>
        <div className="zl-s-card p-[1.1em]">
          <p className="zl-s-label">{s.today}</p>
          <p className="mt-[0.45em] font-display text-[1.3em] font-bold">{s.workout}</p>
          <p className="mt-[0.2em] text-[0.8em] text-eos-on-surface-muted">{s.workoutMeta}</p>
          <div className="mt-[0.6em] flex items-end justify-between">
            <span className="text-[0.75em] text-eos-on-surface-subtle">{s.block}</span>
            <Bars values={[0.4, 0.8, 1, 0.8, 0.4]} />
          </div>
          <div className="mt-[0.8em] flex gap-[0.6em]">
            <span className="zl-s-cta flex flex-1 items-center justify-center gap-[0.4em] py-[0.75em] text-[0.9em]">
              <Play className="h-[1em] w-[1em] fill-current" aria-hidden />
              {s.start}
            </span>
            <span className="flex h-[2.9em] w-[2.9em] items-center justify-center rounded-full border border-white/15">
              <MoreHorizontal className="h-[1.2em] w-[1.2em]" aria-hidden />
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-[0.7em]">
          <div className="zl-s-card flex flex-col items-center p-[0.9em]">
            <p className="zl-s-label mb-[0.5em] self-start">{s.readiness}</p>
            <Ring value={String(Math.round(readiness * 100))} fraction={readiness} size={4.6} />
          </div>
          <div className="zl-s-card p-[0.9em]">
            <p className="zl-s-label">{s.recovery}</p>
            <p className="mt-[0.9em] font-display text-[1.5em] text-eos-on-surface-subtle">—</p>
            <p className="mt-[0.5em] text-[0.7em] font-semibold uppercase tracking-wider">{s.notConnected}</p>
            <p className="text-[0.7em] text-eos-on-surface-subtle">{s.connectSource}</p>
          </div>
        </div>
        <div className="zl-s-card p-[0.9em]">
          <div className="flex items-center justify-between">
            <span>
              <span className="zl-s-label block">{s.week}</span>
              <span className="text-[0.8em] text-eos-on-surface-muted">{s.weekMeta}</span>
            </span>
            <span className="flex gap-[0.3em]" aria-hidden>
              {[1, 1, 0, 1, 0, 0, 0].map((d, i) => (
                <span key={i} className={cn("h-[1.1em] w-[0.9em] rounded-[0.2em] border", d ? "border-eos-voltline bg-eos-voltline" : "border-white/20")} />
              ))}
            </span>
          </div>
        </div>
        <div className="zl-s-card flex items-center gap-[0.8em] p-[0.9em]">
          <span className="flex h-[2.6em] w-[2.6em] items-center justify-center rounded-full bg-eos-telemetry/15 text-eos-telemetry">
            <MapPin className="h-[1.2em] w-[1.2em]" aria-hidden />
          </span>
          <span className="flex-1">
            <span className="zl-s-label block">{copy.map.nearMe}</span>
            <span className="block text-[0.85em] font-semibold">{copy.map.sheet.title}</span>
          </span>
          <span className="text-[0.7em] text-eos-on-surface-subtle">{copy.map.sheet.distance}</span>
        </div>
      </div>
      <Dock active="train" />
    </div>
  );
}

export function MapScreen({ copy }: { copy: Copy }) {
  const m = copy.map;
  return (
    <div className="zl-screen relative h-full overflow-hidden text-eos-on-surface">
      <div className="absolute inset-0">
        <MapArt compact uid="zl-map-screen" />
      </div>
      <div className="relative">
        <StatusBar />
        <div className="flex gap-[0.6em] px-[1.1em]">
          <span className="flex flex-1 items-center gap-[0.6em] rounded-full border border-white/10 bg-eos-floor/85 px-[1em] py-[0.8em] text-[0.8em] text-eos-on-surface-subtle backdrop-blur">
            <Search className="h-[1.1em] w-[1.1em]" aria-hidden />
            {m.search}
          </span>
          <span className="flex h-[2.9em] w-[2.9em] items-center justify-center rounded-full border border-white/10 bg-eos-floor/85">
            <SlidersHorizontal className="h-[1.1em] w-[1.1em]" aria-hidden />
          </span>
        </div>
        <div className="mt-[0.7em] flex gap-[0.45em] overflow-hidden px-[1.1em]">
          {m.filters.map((f, i) => (
            <span key={f} className={cn("whitespace-nowrap rounded-full px-[0.9em] py-[0.45em] text-[0.7em]", i === 0 ? "bg-eos-voltline font-semibold text-eos-floor" : "border border-white/10 bg-eos-floor/80")}>
              {f}
            </span>
          ))}
        </div>
      </div>
      <span className="absolute bottom-[16.5em] right-[1.1em] flex h-[2.8em] w-[2.8em] items-center justify-center rounded-full border border-white/10 bg-eos-floor/90">
        <LocateFixed className="h-[1.2em] w-[1.2em]" aria-hidden />
      </span>
      <div className="absolute inset-x-0 bottom-[5.2em] z-[5] rounded-t-[1.6em] border-t border-white/10 bg-eos-floor/95 px-[1.3em] pb-[1em] pt-[0.6em] backdrop-blur">
        <span className="mx-auto mb-[0.8em] block h-[0.25em] w-[2.6em] rounded-full bg-white/20" />
        <p className="font-display text-[1.15em] font-bold">{m.sheet.title}</p>
        <p className="text-[0.75em] text-eos-on-surface-muted">{m.sheet.meta}</p>
        <div className="mt-[0.8em] flex items-center gap-[0.6em]">
          <span className="zl-s-cta flex items-center gap-[0.4em] px-[1.1em] py-[0.6em] text-[0.8em]">
            <Navigation className="h-[1em] w-[1em]" aria-hidden />
            {m.sheet.route}
          </span>
          <span className="text-[0.75em] text-eos-on-surface-subtle">{m.sheet.distance}</span>
        </div>
      </div>
      <Dock active="map" />
    </div>
  );
}

export function AscendScreen({ copy }: { copy: Copy }) {
  const t = copy.train.screen;
  const i = copy.intelligence;
  const n = copy.nutrition.screen;
  return (
    <div className="zl-screen relative h-full text-eos-on-surface">
      <StatusBar />
      <div className="px-[1.3em] pb-[0.8em] pt-[0.5em]">
        <p className="font-display text-[1.45em] font-extrabold uppercase tracking-tight">Ascend</p>
        <p className="zl-s-label">{copy.intelligence.eyebrow}</p>
      </div>
      <div className="space-y-[0.8em] px-[1.3em]">
        <div className="zl-s-card grid grid-cols-4 gap-[0.3em] p-[0.9em]">
          <Ring value="78" fraction={0.78} label={t.readiness} size={3.3} />
          <Ring value="N/C" fraction={null} label={t.recovery} size={3.3} tone="telemetry" />
          <Ring value="7.2h" fraction={0.82} label="Sleep" size={3.3} tone="connect" />
          <Ring value="0.9" fraction={0.6} label="Load" size={3.3} tone="telemetry" />
        </div>
        <div className="zl-s-card p-[1em]">
          <div className="flex gap-[0.8em]">
            <span className="flex h-[2.6em] w-[2.6em] shrink-0 items-center justify-center rounded-full bg-eos-telemetry/15 text-eos-telemetry">
              <BrainCircuit className="h-[1.3em] w-[1.3em]" aria-hidden />
            </span>
            <span>
              <span className="block text-[0.85em] font-semibold">{i.outputTitle}</span>
              <span className="mt-[0.3em] block text-[0.72em] text-eos-on-surface-muted">{i.outputBody}</span>
            </span>
          </div>
          <p className="zl-s-label mt-[0.7em] text-right">{i.confidence}</p>
        </div>
        <div className="zl-s-card flex items-center gap-[1em] p-[1em]">
          <Ring value="1.9k" fraction={0.64} size={4.4} tone="connect" />
          <div className="flex-1 space-y-[0.5em]">
            {[
              [n.protein, 0.7],
              [n.carbs, 0.55],
              [n.fat, 0.4]
            ].map(([label, v]) => (
              <div key={label as string}>
                <div className="flex justify-between text-[0.7em] text-eos-on-surface-muted">
                  <span>{label as string}</span>
                </div>
                <div className="mt-[0.2em] h-[0.3em] rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-eos-connect" style={{ width: `${(v as number) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="zl-s-card p-[1em]">
          <p className="zl-s-label">{copy.ascend.achievements}</p>
          <div className="mt-[0.7em] grid grid-cols-3 gap-[0.5em]">
            {copy.ascend.milestones.slice(0, 3).map((m, idx) => (
              <span key={m.title} className="flex flex-col items-center gap-[0.35em] rounded-[0.9em] bg-white/[0.03] p-[0.6em] text-center">
                <Medal className={cn("h-[1.4em] w-[1.4em]", idx === 2 ? "text-eos-on-surface-subtle" : "text-eos-voltline")} aria-hidden />
                <span className="text-[0.62em] leading-tight text-eos-on-surface-muted">{m.title}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <Dock active="ascend" />
    </div>
  );
}

export function NutritionScreen({ copy }: { copy: Copy }) {
  const s = copy.nutrition.screen;
  return (
    <div className="zl-screen relative h-full text-eos-on-surface">
      <StatusBar />
      <Header title={s.title} right={<BarChart3 className="h-[1.3em] w-[1.3em]" aria-hidden />} />
      <div className="space-y-[0.8em] px-[1.3em]">
        <span className="inline-flex rounded-full border border-eos-connect/40 bg-eos-connect/10 px-[0.9em] py-[0.4em] text-[0.72em] text-eos-connect">{s.goal}</span>
        <div className="zl-s-card flex items-center gap-[1.1em] p-[1.1em]">
          <Ring value="2,450" fraction={0.62} size={6} tone="connect" />
          <div className="flex-1 space-y-[0.6em]">
            <p className="zl-s-label">{s.kcal}</p>
            {[
              [s.protein, 0.72, "bg-eos-voltline"],
              [s.carbs, 0.58, "bg-eos-connect"],
              [s.fat, 0.44, "bg-eos-telemetry"]
            ].map(([label, v, cls]) => (
              <div key={label as string}>
                <p className="text-[0.72em] text-eos-on-surface-muted">{label as string}</p>
                <div className="mt-[0.2em] h-[0.35em] rounded-full bg-white/10">
                  <div className={cn("h-full rounded-full", cls as string)} style={{ width: `${(v as number) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        {s.meals.map((meal, idx) => (
          <div key={meal} className="zl-s-card flex items-center gap-[0.8em] p-[0.9em]">
            <span className="flex h-[2.4em] w-[2.4em] items-center justify-center rounded-[0.7em] bg-eos-surface-container-high font-mono text-[0.75em] text-eos-on-surface-muted">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <span className="text-[0.8em]">{meal}</span>
          </div>
        ))}
        <div className="zl-s-card flex items-center gap-[0.8em] p-[0.9em]">
          <Droplets className="h-[1.3em] w-[1.3em] text-eos-telemetry" aria-hidden />
          <span className="flex-1 text-[0.8em]">{s.hydration}</span>
          <span className="flex gap-[0.25em]" aria-hidden>
            {[1, 1, 1, 1, 1, 0, 0, 0].map((v, i) => (
              <span key={i} className={cn("h-[1.2em] w-[0.55em] rounded-[0.15em]", v ? "bg-eos-telemetry" : "bg-white/10")} />
            ))}
          </span>
        </div>
      </div>
      <Dock active="profile" />
    </div>
  );
}

export function WatchScreen({ copy }: { copy: Copy }) {
  return (
    <div className="relative flex h-full flex-col items-center justify-center text-eos-on-surface" style={{ fontSize: "7cqw" }}>
      <svg viewBox="0 0 100 100" className="absolute inset-[4%] -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r="46" className="stroke-white/10" strokeWidth="4" fill="none" />
        <circle cx="50" cy="50" r="46" className="stroke-eos-voltline" strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray="289" strokeDashoffset="95" />
      </svg>
      <span className="font-mono text-[0.9em] text-eos-on-surface-subtle">{copy.train.screen.sport.toUpperCase()}</span>
      <span className="font-display text-[2.4em] font-bold leading-none tabular-nums">4:48</span>
      <span className="font-mono text-[0.8em] text-eos-voltline">/KM · 152 BPM</span>
    </div>
  );
}

const SCREENS: Record<LandingScreenId, (props: { copy: Copy }) => ReactNode> = {
  feed: FeedScreen,
  map: MapScreen,
  train: TrainScreen,
  ascend: AscendScreen,
  nutrition: NutritionScreen
};

export function ProductScreen({ id, copy }: { id: LandingScreenId; copy: Copy }) {
  const Screen = SCREENS[id];
  return <Screen copy={copy} />;
}

/** Desktop web layout: sidebar + the selected screen + two context panels. */
export function DesktopScreen({ id, copy }: { id: LandingScreenId; copy: Copy }) {
  const tabs = copy.devices.tabs;
  const items: [LandingScreenId, ReactNode][] = [
    ["feed", <Home key="f" className="h-[1.1em] w-[1.1em]" aria-hidden />],
    ["map", <MapIcon key="m" className="h-[1.1em] w-[1.1em]" aria-hidden />],
    ["train", <ChevronsUp key="t" className="h-[1.1em] w-[1.1em]" aria-hidden />],
    ["ascend", <Trophy key="a" className="h-[1.1em] w-[1.1em]" aria-hidden />],
    ["nutrition", <BarChart3 key="n" className="h-[1.1em] w-[1.1em]" aria-hidden />]
  ];
  return (
    <div className="flex h-full text-eos-on-surface" style={{ fontSize: "1.45cqw" }}>
      <aside className="flex w-[14em] flex-col gap-[0.4em] border-r border-white/[0.06] p-[1.2em]">
        <span className="mb-[1em] font-display text-[1.1em] font-extrabold">FITCONNECT</span>
        {items.map(([key, icon]) => (
          <span key={key} className={cn("flex items-center gap-[0.7em] rounded-[0.6em] px-[0.8em] py-[0.6em] text-[0.9em]", key === id ? "bg-eos-voltline/15 text-eos-voltline" : "text-eos-on-surface-muted")}>
            {icon}
            {tabs[key]}
          </span>
        ))}
      </aside>
      <div className="grid flex-1 grid-cols-[1fr_1fr] gap-[1.2em] p-[1.4em]">
        <div className="relative overflow-hidden rounded-[1em] border border-white/[0.06]" style={{ containerType: "inline-size" }}>
          <div className="absolute inset-0 origin-top" style={{ fontSize: "3.6cqw" }}>
            <ProductScreen id={id} copy={copy} />
          </div>
        </div>
        <div className="flex flex-col gap-[1.2em]">
          <div className="rounded-[1em] border border-white/[0.06] bg-eos-surface-container-low/60 p-[1.2em]">
            <p className="font-mono text-[0.7em] uppercase tracking-[0.2em] text-eos-on-surface-subtle">{copy.train.screen.week}</p>
            <div className="mt-[1em] flex h-[7em] items-end gap-[0.6em]">
              {[0.4, 0.7, 0, 0.9, 0, 0.55, 0].map((v, i) => (
                <span key={i} className="flex-1 rounded-t-[0.3em] bg-eos-voltline" style={{ height: `${Math.max(v, 0.06) * 100}%`, opacity: v ? 1 : 0.15 }} />
              ))}
            </div>
          </div>
          <div className="flex-1 rounded-[1em] border border-white/[0.06] bg-eos-surface-container-low/60 p-[1.2em]">
            <p className="font-mono text-[0.7em] uppercase tracking-[0.2em] text-eos-telemetry">{copy.intelligence.outputLabel}</p>
            <p className="mt-[0.6em] font-display text-[1.3em] font-bold leading-tight">{copy.intelligence.outputTitle}</p>
            <p className="mt-[0.6em] text-[0.85em] text-eos-on-surface-muted">{copy.intelligence.outputBody}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
