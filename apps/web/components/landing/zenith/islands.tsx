"use client";

import { Check, Dumbbell, HeartPulse, Moon, Pause, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { FlagSquare } from "@/components/flag-square";
import { LANGS, SUPPORTED_LANGS, type Lang } from "@/lib/i18n/types";
import type { LandingScreenId, LandingZenithCopy } from "@/lib/landing/copy-types";
import { fetchScreen, SCREEN_IDS, screenSrc } from "@/lib/landing/screen-fragments";
import { shouldReduceMotion } from "@/lib/motion/should-reduce-motion";
import { cn } from "@/lib/utils";
import { DesktopFrame, PhoneFrame } from "./frames";

/**
 * Client islands of the Zenith landing. Everything else on `/` is a Server Component: these are
 * the only pieces that hydrate, and each receives just the strings it renders.
 */

const i = (n: number) => ({ ["--zl-i" as string]: n }) as CSSProperties;

/* 04 — Readiness: connect / disconnect a source (a score never appears without one) ── */
export function RecoveryDemo({
  r,
  example,
  outputTitle
}: {
  r: Pick<LandingZenithCopy["recovery"], "steps" | "ringLabel" | "connected" | "notConnected" | "notConnectedBody">;
  example: string;
  outputTitle: string;
}) {
  const [connected, setConnected] = useState(true);
  const stepIcons = [Moon, HeartPulse, Dumbbell];
  const radius = 88;
  const circ = 2 * Math.PI * radius;
  return (
    <ol className="mt-16 grid gap-6 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-10">
      <li className="rounded-3xl border border-white/[0.08] bg-[var(--zl-card)] p-7" data-zl-reveal>
        <p className="zl-mono text-eos-telemetry">01 · {r.steps[0].label}</p>
        <div className="mt-5 flex gap-3" aria-hidden>
          {stepIcons.map((Icon, n) => (
            <span key={n} className={cn("flex h-11 w-11 items-center justify-center rounded-full border", connected ? "border-eos-telemetry/40 text-eos-telemetry" : "border-white/10 text-eos-on-surface-subtle")}>
              <Icon className="h-5 w-5" />
            </span>
          ))}
        </div>
        <p className="mt-5 text-eos-on-surface-muted">{r.steps[0].text}</p>
      </li>
      <li className="flex flex-col items-center gap-5" data-zl-reveal style={i(1)}>
        <p className="zl-mono text-eos-telemetry">02 · {r.steps[1].label}</p>
        <div className="relative h-56 w-56" role="img" aria-label={connected ? `${r.ringLabel}: 78 — ${example}` : `${r.ringLabel}: ${r.notConnected}`}>
          <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden>
            <circle cx="100" cy="100" r={radius} fill="none" className="stroke-white/[0.08]" strokeWidth="10" />
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              className={cn("transition-[stroke-dashoffset,stroke] duration-700", connected ? "stroke-eos-voltline" : "stroke-white/20")}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={connected ? circ : "4 10"}
              strokeDashoffset={connected ? circ * (1 - 0.78) : 0}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="zl-mono text-[0.6rem] text-eos-on-surface-subtle">{r.ringLabel}</span>
            <span className="zl-display mt-1 text-6xl tabular-nums">{connected ? "78" : "—"}</span>
            <span className="zl-mono mt-1 text-[0.55rem] text-eos-on-surface-subtle">{connected ? example : r.notConnected}</span>
          </div>
        </div>
        <div className="flex rounded-full border border-white/10 p-1" role="group" aria-label={r.ringLabel}>
          {[true, false].map((state) => (
            <button
              key={String(state)}
              type="button"
              aria-pressed={connected === state}
              onClick={() => setConnected(state)}
              className={cn("min-h-11 rounded-full px-4 text-sm transition-colors", connected === state ? "bg-eos-on-surface text-eos-floor" : "text-eos-on-surface-muted hover:text-eos-on-surface")}
            >
              {state ? r.connected : r.notConnected}
            </button>
          ))}
        </div>
      </li>
      <li className="rounded-3xl border border-white/[0.08] bg-[var(--zl-card)] p-7" data-zl-reveal style={i(2)}>
        <p className="zl-mono text-eos-telemetry">03 · {r.steps[2].label}</p>
        <p className="mt-5 font-display text-2xl font-bold" aria-live="polite">
          {connected ? outputTitle : r.notConnected}
        </p>
        <p className="mt-3 text-eos-on-surface-muted">{connected ? r.steps[2].text : r.notConnectedBody}</p>
      </li>
    </ol>
  );
}

/* 06 — Map filters: the markers are server-rendered; the filter is one attribute on the chapter ── */
export function MapFilters({ label, filters }: { label: string; filters: [string, string, string, string] }) {
  const keys = ["all", "master", "secret", "beginner"] as const;
  const [filter, setFilter] = useState<(typeof keys)[number]>("all");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scope = ref.current?.closest<HTMLElement>("[data-zl-map-scope]");
    if (!scope) return;
    if (filter === "all") scope.removeAttribute("data-zl-map-filter");
    else scope.setAttribute("data-zl-map-filter", filter);
  }, [filter]);
  return (
    <div ref={ref} className="flex flex-wrap gap-2" role="group" aria-label={label} data-zl-reveal style={i(3)}>
      {keys.map((f, n) => (
        <button
          key={f}
          type="button"
          aria-pressed={filter === f}
          onClick={() => setFilter(f)}
          className={cn("min-h-11 rounded-full px-5 text-sm transition-colors", filter === f ? "bg-eos-voltline font-semibold text-eos-floor" : "zl-chip text-eos-on-surface-muted hover:text-eos-on-surface")}
        >
          {filters[n]}
        </button>
      ))}
    </div>
  );
}

/* 07 — Nutrition goal selector ── */
export function NutritionGoals({ label, goals }: { label: string; goals: LandingZenithCopy["nutrition"]["goals"] }) {
  const [goal, setGoal] = useState(2);
  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {goals.map((g, idx) => (
          <button
            key={g.label}
            type="button"
            aria-pressed={goal === idx}
            onClick={() => setGoal(idx)}
            className={cn(
              "min-h-11 rounded-full border px-5 text-sm transition-colors",
              goal === idx ? "border-eos-connect bg-eos-connect/15 text-eos-on-surface" : "border-white/10 text-eos-on-surface-muted hover:text-eos-on-surface"
            )}
          >
            {g.label}
          </button>
        ))}
      </div>
      <p className="mt-5 min-h-[3rem] text-lg text-eos-on-surface" aria-live="polite">
        {goals[goal].text}
      </p>
    </>
  );
}

/* 11 — Coach consent scopes ── */
const SCOPE_KEYS = ["training", "recovery", "performance", "nutrition", "notes"] as const;
type ScopeKey = (typeof SCOPE_KEYS)[number];

export function CoachScopes({ scopes, shared: sharedLabel, private: privateLabel }: Pick<LandingZenithCopy["coach"], "scopes" | "shared" | "private">) {
  const [shared, setShared] = useState<Record<ScopeKey, boolean>>({ training: true, recovery: true, performance: true, nutrition: false, notes: false });
  return (
    <ul className="mt-6 divide-y divide-white/[0.06]">
      {SCOPE_KEYS.map((key) => (
        <li key={key} className="flex items-center justify-between py-3">
          <span>{scopes[key]}</span>
          <button
            type="button"
            aria-pressed={shared[key]}
            aria-label={`${scopes[key]}: ${shared[key] ? sharedLabel : privateLabel}`}
            onClick={() => setShared((s) => ({ ...s, [key]: !s[key] }))}
            className={cn(
              "min-h-11 min-w-[7.5rem] rounded-full border px-4 text-sm transition-colors",
              shared[key] ? "border-eos-voltline/60 bg-eos-voltline/10 text-eos-voltline" : "border-white/10 text-eos-on-surface-subtle"
            )}
          >
            {shared[key] ? sharedLabel : privateLabel}
          </button>
        </li>
      ))}
    </ul>
  );
}

/* 12 — Device showcase tabs. Every screen is a static fragment (screen-fragments.ts): all ten are
   fetched once as the chapter approaches, then switching is instant and nothing hydrates. ── */
export function DeviceTabs({
  lang,
  initial,
  preview,
  tablist,
  tabs,
  watch
}: {
  lang: Lang;
  initial: LandingScreenId;
  preview: string;
  tablist: string;
  tabs: Record<LandingScreenId, string>;
  watch: ReactNode;
}) {
  const ids = SCREEN_IDS;
  const [active, setActive] = useState<LandingScreenId>(initial);
  const [leaving, setLeaving] = useState(false);
  const [screens, setScreens] = useState<Record<string, string>>({});
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const fetchPanel = useCallback(
    (id: LandingScreenId) =>
      Promise.all([screenSrc(lang, id), screenSrc(lang, `desktop-${id}`)].map((src) => fetchScreen(src).then((html) => [src, html] as const))).then((pairs) =>
        setScreens((prev) => ({ ...prev, ...Object.fromEntries(pairs) }))
      ),
    [lang]
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const prefetch = () => {
      void fetchPanel(active).catch(() => undefined);
      for (const id of ids) if (id !== active) void fetchPanel(id).catch(() => undefined);
    };
    if (typeof IntersectionObserver === "undefined") {
      prefetch();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          prefetch();
        }
      },
      { rootMargin: "150% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
    // `active` is read once per language: the prefetch covers every tab.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchPanel, ids]);

  const select = useCallback(
    (id: LandingScreenId) => {
      if (id === active) return;
      // Optimistic aria-selected: never wait on fragment fetch under multi-worker load.
      setLeaving(true);
      setActive(id);
      window.clearTimeout(timer.current);
      const started = Date.now();
      const settle = () => {
        timer.current = window.setTimeout(() => {
          setLeaving(false);
        }, Math.max(0, 180 - (Date.now() - started)));
      };
      fetchPanel(id).then(settle, settle);
    },
    [active, fetchPanel]
  );
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (idx + (e.key === "ArrowRight" ? 1 : -1) + ids.length) % ids.length;
    tabRefs.current[next]?.focus();
    select(ids[next]);
  };

  return (
    <div ref={rootRef}>
      <div role="tablist" aria-label={tablist} className="mx-auto mt-12 flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-full border border-white/10 p-1">
        {ids.map((id, n) => (
          <button
            key={id}
            ref={(el) => {
              tabRefs.current[n] = el;
            }}
            type="button"
            role="tab"
            id={`zl-tab-${id}`}
            aria-selected={active === id}
            aria-controls="zl-devices-panel"
            tabIndex={active === id ? 0 : -1}
            onClick={() => select(id)}
            onKeyDown={(e) => onKey(e, n)}
            className={cn("min-h-11 rounded-full px-5 text-sm transition-colors", active === id ? "bg-eos-voltline font-semibold text-eos-floor" : "text-eos-on-surface-muted hover:text-eos-on-surface")}
          >
            {tabs[id]}
          </button>
        ))}
      </div>
      <div id="zl-devices-panel" role="tabpanel" aria-labelledby={`zl-tab-${active}`} className="relative mx-auto mt-14 max-w-5xl">
        <div className="zl-swap hidden md:block" data-leaving={leaving}>
          <DesktopFrame key={`d-${active}`} label={`${preview}: ${tabs[active]} — web`} html={screens[screenSrc(lang, `desktop-${active}`)] ?? ""} />
        </div>
        <div className="zl-swap relative z-10 mx-auto w-fit md:absolute md:-bottom-16 md:-right-4 md:mx-0 lg:-right-10" data-leaving={leaving}>
          <PhoneFrame key={`p-${active}`} label={`${preview}: ${tabs[active]}`} width="clamp(14rem, 19vw, 15.5rem)" html={screens[screenSrc(lang, active)] ?? ""} />
        </div>
        <div className="absolute -bottom-6 left-[6%] z-10 hidden md:block">{watch}</div>
      </div>
    </div>
  );
}

/* 13 — World filmstrip pause (WCAG 2.2.2). The strip is server-rendered in the same chapter. ── */
export function WorldPause({ pause, play }: { pause: string; play: string }) {
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  // The server sends one set of cards; the loop needs a second one. Re-cloned when the language changes.
  useEffect(() => {
    const strip = ref.current?.closest("section")?.querySelector<HTMLElement>(".zl-strip");
    if (!strip) return;
    strip.querySelectorAll("[data-zl-clone]").forEach((n) => n.remove());
    delete strip.dataset.looped;
    if (shouldReduceMotion()) return;
    for (const card of Array.from(strip.children)) {
      const clone = card.cloneNode(true) as HTMLElement;
      clone.setAttribute("data-zl-clone", "");
      strip.appendChild(clone);
    }
    strip.dataset.looped = "";
  }, [pause]);
  useEffect(() => {
    const strip = ref.current?.closest("section")?.querySelector<HTMLElement>(".zl-strip");
    strip?.setAttribute("data-paused", String(paused));
  }, [paused]);
  return (
    <button ref={ref} type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} className="zl-chip min-h-11 self-start text-sm md:self-auto">
      {paused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
      {paused ? play : pause}
    </button>
  );
}

/* Language: the landing is prerendered per language and chosen by cookie (middleware.ts). ── */
const LANG_KEY = "fitconnect.lang";

const isLang = (value: string | null | undefined): value is Lang => !!value && (SUPPORTED_LANGS as string[]).includes(value);

function readLangCookie(): Lang | null {
  const value = document.cookie.match(/(?:^|;\s*)fitconnect\.lang=([a-z]{2})/)?.[1];
  return isLang(value) ? value : null;
}

function readStoredLang(): Lang | null {
  try {
    const value = window.localStorage.getItem(LANG_KEY);
    return isLang(value) ? value : null;
  } catch {
    return null;
  }
}

function writeLangCookie(l: Lang) {
  document.cookie = `${LANG_KEY}=${l}; path=/; max-age=31536000; samesite=lax`;
}

/** Remembers a language for the landing (cookie, read by the middleware) and the app (localStorage, read by LanguageProvider). */
function persistLang(l: Lang) {
  writeLangCookie(l);
  try {
    window.localStorage.setItem(LANG_KEY, l);
  } catch {
    /* storage may be blocked — the cookie is enough for the landing */
  }
}

/**
 * Keeps the landing in step with the visitor's language without the app dictionaries: sets the
 * document language, adopts the Accept-Language choice on a first visit, and re-renders the server
 * chapters (router.refresh) when an earlier explicit choice differs from this prerender.
 */
export function LangSync({ lang }: { lang: Lang }) {
  const router = useRouter();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const cookie = readLangCookie();
    const stored = readStoredLang();
    if (!cookie && !stored) {
      persistLang(lang);
      return;
    }
    const chosen = cookie ?? stored;
    if (!cookie && stored) writeLangCookie(stored);
    if (chosen && chosen !== lang) router.refresh();
  }, [lang, router]);

  return null;
}

/** Footer language picker for the landing (same look as the app's LangPicker, no dictionary download). */
export function LandingLangPicker({ lang, label, listLabel }: { lang: Lang; label: string; listLabel: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<Lang | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => setPending(null), [lang]);

  const shown = pending ?? lang;
  const current = LANGS.find((l) => l.code === shown) ?? LANGS[0];

  const choose = (l: Lang) => {
    setOpen(false);
    if (l === lang) return;
    setPending(l);
    persistLang(l);
    document.documentElement.lang = l;
    router.refresh();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label} — ${current.label}`}
        className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-ink-800 bg-ink-900/40 px-2.5 text-xs text-ink-200 transition-colors hover:border-ink-700 hover:text-ink-50"
      >
        <FlagSquare code={current.flag} className="h-4 w-4" />
        <span className="tabular-nums">{current.code.toUpperCase()}</span>
      </button>
      {open ? (
        <ul id={listId} role="listbox" aria-label={listLabel} className="absolute bottom-full left-0 z-50 mb-2 w-48 rounded-2xl border border-ink-800 bg-ink-950/95 p-1.5 shadow-elevated backdrop-blur-xl">
          {LANGS.map((l) => {
            const selected = l.code === shown;
            return (
              <li key={l.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  lang={l.code}
                  onClick={() => choose(l.code)}
                  className={cn("flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors", selected ? "bg-brand-500/15 text-ink-50" : "text-ink-200 hover:bg-ink-800/60")}
                >
                  <FlagSquare code={l.flag} className="h-5 w-5" />
                  <span className="flex-1">{l.native}</span>
                  {selected ? <Check className="h-4 w-4 text-brand-300" aria-hidden /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
