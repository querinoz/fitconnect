"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Barbell,
  Heartbeat,
  MapPin,
  UsersThree,
  ForkKnife,
  Sparkle,
  Storefront,
  GearSix,
  ArrowRight,
  ChartLineUp,
  CalendarBlank,
  DeviceMobile,
  Lightning,
  Question,
  Path,
} from "@phosphor-icons/react";
import { usePersonaStore } from "@/lib/persona/store";
import { cn } from "@/lib/utils";

export type ModuleCategory =
  | "performance"
  | "social"
  | "fuel"
  | "intelligence"
  | "platform";

export type ModuleStatus = "ready" | "empty" | "experimental";

export type ZenithModule = {
  id: string;
  domain: string;
  title: string;
  summary: string;
  category: ModuleCategory;
  status: ModuleStatus;
  href?: string;
  action?: "open-persona";
};

/** FitConnect product domains — catalog only; no invented metrics, money, or coaches. */
export const ZENITH_MODULES: readonly ZenithModule[] = [
  {
    id: "training",
    domain: "Training",
    title: "TRAIN",
    summary: "Guided sessions and sport routing. Opens the athlete TRAIN surface.",
    category: "performance",
    status: "ready",
    href: "/train",
  },
  {
    id: "recovery",
    domain: "Recovery",
    title: "Recovery",
    summary: "Recovery destination. Wearable signals stay NOT_CONNECTED until a real source exists.",
    category: "performance",
    status: "empty",
    href: "/recovery",
  },
  {
    id: "map",
    domain: "Map",
    title: "Map",
    summary: "Spots and routes. Spot DB may be unavailable — map chrome still loads.",
    category: "social",
    status: "empty",
    href: "/map",
  },
  {
    id: "community",
    domain: "Community",
    title: "Feed",
    summary: "Social feed only. Training metrics never appear here (Strava never social).",
    category: "social",
    status: "ready",
    href: "/feed",
  },
  {
    id: "nutrition",
    domain: "Nutrition",
    title: "Nutrition",
    summary: "Meals, grocery, and recipes hub. No fabricated macros.",
    category: "fuel",
    status: "ready",
    href: "/nutrition",
  },
  {
    id: "persona",
    domain: "Persona",
    title: "Persona",
    summary: "Leo / Maya companion sheet from chrome. No invented biometrics.",
    category: "intelligence",
    status: "experimental",
    action: "open-persona",
  },
  {
    id: "marketplace",
    domain: "Marketplace",
    title: "Coaches",
    summary: "Coach directory. Empty when no coaches are listed — never invent people.",
    category: "social",
    status: "empty",
    href: "/coaches",
  },
  {
    id: "system",
    domain: "System",
    title: "Appearance",
    summary: "Theme, motion preference, and shell settings.",
    category: "platform",
    status: "ready",
    href: "/settings/appearance",
  },
  {
    id: "ascend",
    domain: "Ascend",
    title: "Dashboard",
    summary: "Athlete home / Ascend. Readiness stays honest-empty without wearables.",
    category: "performance",
    status: "ready",
    href: "/dashboard",
  },
  {
    id: "sessions",
    domain: "Sessions",
    title: "Sessions",
    summary: "Booked and upcoming sessions. Empty list when none are scheduled.",
    category: "performance",
    status: "empty",
    href: "/sessions",
  },
  {
    id: "programs",
    domain: "Programs",
    title: "Programs",
    summary: "Browse training programs. Catalog may be empty — never invent plans.",
    category: "performance",
    status: "empty",
    href: "/programs",
  },
  {
    id: "devices",
    domain: "Devices",
    title: "Devices",
    summary: "Wearable / adapter connections. Health Connect core; Strava never social.",
    category: "platform",
    status: "empty",
    href: "/devices",
  },
  {
    id: "insights",
    domain: "Insights",
    title: "Insights",
    summary: "AI insight surface. No fabricated biometrics or Strava-derived ML.",
    category: "intelligence",
    status: "experimental",
    href: "/insights",
  },
  {
    id: "help",
    domain: "Help",
    title: "Help",
    summary: "Support and product help chrome.",
    category: "platform",
    status: "ready",
    href: "/help",
  },
] as const;

export const MODULE_CATEGORIES: { id: "all" | ModuleCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "performance", label: "Performance" },
  { id: "social", label: "Social" },
  { id: "fuel", label: "Fuel" },
  { id: "intelligence", label: "Intelligence" },
  { id: "platform", label: "Platform" },
];

const ICONS: Record<string, typeof Barbell> = {
  training: Barbell,
  recovery: Heartbeat,
  map: MapPin,
  community: UsersThree,
  nutrition: ForkKnife,
  persona: Sparkle,
  marketplace: Storefront,
  system: GearSix,
  ascend: ChartLineUp,
  sessions: CalendarBlank,
  programs: Path,
  devices: DeviceMobile,
  insights: Lightning,
  help: Question,
};

function statusLabel(status: ModuleStatus) {
  if (status === "empty") return "Honest empty";
  if (status === "experimental") return "Experimental";
  return "Ready";
}

const STATUS_FILTERS: { id: "all" | ModuleStatus; label: string }[] = [
  { id: "all", label: "Any status" },
  { id: "ready", label: "Ready" },
  { id: "empty", label: "Honest empty" },
  { id: "experimental", label: "Experimental" },
];

export function ModulesCatalog() {
  const [filter, setFilter] = useState<"all" | ModuleCategory>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ModuleStatus>("all");
  const [selectedId, setSelectedId] = useState<string>(ZENITH_MODULES[0]?.id ?? "training");
  const setPersonaOpen = usePersonaStore((s) => s.setOpen);

  const visible = useMemo(() => {
    return ZENITH_MODULES.filter((m) => {
      if (filter !== "all" && m.category !== filter) return false;
      if (statusFilter !== "all" && m.status !== statusFilter) return false;
      return true;
    });
  }, [filter, statusFilter]);

  const selected =
    visible.find((m) => m.id === selectedId) ?? visible[0] ?? ZENITH_MODULES[0];

  return (
    <section
      className="space-y-4"
      data-testid="zenith-modules-catalog"
      aria-labelledby="zenith-modules-title"
    >
      <header className="space-y-2">
        <p className="eos-label-caps text-eos-voltline">Reference 5 · density</p>
        <h2 id="zenith-modules-title" className="font-display text-2xl font-bold text-white">
          Modules
        </h2>
        <p className="max-w-3xl text-sm text-white/70">
          Product domain catalog — filter, select, open. No invented scores, earnings, or coaches.
        </p>
      </header>

      <div className="space-y-2">
        <div
          role="tablist"
          aria-label="Module categories"
          className="flex flex-wrap gap-2"
          data-testid="zenith-modules-filters"
        >
          {MODULE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={filter === cat.id}
              data-testid={`zenith-modules-filter-${cat.id}`}
              onClick={() => setFilter(cat.id)}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
                filter === cat.id
                  ? "border-eos-voltline bg-eos-voltline text-eos-floor"
                  : "border-white/15 bg-eos-carbon/60 text-white/80 hover:border-white/30"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <div
          role="tablist"
          aria-label="Module status"
          className="flex flex-wrap gap-2"
          data-testid="zenith-modules-status-filters"
        >
          {STATUS_FILTERS.map((st) => (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === st.id}
              data-testid={`zenith-modules-status-${st.id}`}
              onClick={() => setStatusFilter(st.id)}
              className={cn(
                "inline-flex min-h-10 items-center rounded-full border px-3 text-xs font-semibold transition-colors",
                statusFilter === st.id
                  ? "border-white/40 bg-white/10 text-white"
                  : "border-white/10 bg-transparent text-white/55 hover:border-white/25 hover:text-white/80"
              )}
            >
              {st.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-white/45" data-testid="zenith-modules-count">
          Showing {visible.length} of {ZENITH_MODULES.length} modules
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <ul
          className="grid gap-3 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-2 xl:grid-cols-3"
          data-testid="zenith-modules-grid"
        >
          {visible.map((mod) => {
            const Icon = ICONS[mod.id] ?? GearSix;
            const active = selected?.id === mod.id;
            return (
              <li key={mod.id}>
                <button
                  type="button"
                  data-testid={`zenith-module-card-${mod.id}`}
                  data-selected={active ? "true" : "false"}
                  aria-pressed={active}
                  onClick={() => setSelectedId(mod.id)}
                  className={cn(
                    "eos-surface-plate flex min-h-[9.5rem] w-full flex-col gap-3 p-4 text-left transition-[outline,box-shadow]",
                    active && "ring-2 ring-eos-voltline ring-offset-2 ring-offset-eos-floor"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/20 text-eos-voltline">
                      <Icon size={20} weight="duotone" aria-hidden />
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                        mod.status === "ready" && "bg-eos-voltline/15 text-eos-voltline",
                        mod.status === "empty" && "bg-white/10 text-white/60",
                        mod.status === "experimental" && "bg-eos-iris/20 text-[#B8B4FF]"
                      )}
                    >
                      {statusLabel(mod.status)}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45">
                      {mod.domain}
                    </p>
                    <p className="mt-1 text-base font-semibold text-white">{mod.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-white/65">{mod.summary}</p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>

        <aside
          className="eos-surface-plate flex flex-col gap-4 p-5 lg:col-span-4"
          data-testid="zenith-modules-context"
          aria-live="polite"
        >
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-eos-voltline">
              Selected · {selected.domain}
            </p>
            <h3 className="mt-2 font-display text-xl font-bold text-white">{selected.title}</h3>
            <p className="mt-2 text-sm text-white/70">{selected.summary}</p>
            <p className="mt-3 text-xs text-white/50">
              Status: {statusLabel(selected.status)}
              {selected.status === "empty"
                ? " — surface may show empty / NOT_CONNECTED / unavailable until real data exists."
                : null}
            </p>
          </div>

          {selected.href ? (
            <Link
              href={selected.href}
              data-testid="zenith-modules-open"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-eos-voltline px-5 text-sm font-semibold text-eos-floor"
            >
              Open {selected.title}
              <ArrowRight size={16} weight="bold" aria-hidden />
            </Link>
          ) : selected.action === "open-persona" ? (
            <button
              type="button"
              data-testid="zenith-modules-open"
              onClick={() => setPersonaOpen(true)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-eos-voltline px-5 text-sm font-semibold text-eos-floor"
            >
              Open Persona
              <ArrowRight size={16} weight="bold" aria-hidden />
            </button>
          ) : null}
        </aside>
      </div>
    </section>
  );
}
