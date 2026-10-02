import { CalendarCheck2, CircleOff, Radio, Sparkles, Users } from "lucide-react";
import { Fragment, type CSSProperties } from "react";
import type { Lang } from "@/lib/i18n/types";
import type { LandingZenithCopy } from "@/lib/landing/copy-types";
import { SPORT_HANDOFFS, type LandingChapterId } from "@/lib/landing/scene-journey";
import { screenSrc } from "@/lib/landing/screen-fragments";
import { REGISTERED_SPORTS } from "@/lib/landing/sport-scenes";
import { renderStatic } from "@/lib/landing/static-markup";
import { cn } from "@/lib/utils";
import { RecoveryDemo } from "./islands";
import { CtaLink, fitChars, PhoneFrame, PreviewTag, sceneAttrs, SectionHeader } from "./primitives";
import { TrainScreen } from "./product-screens";
import { SCENE_ACCENT } from "./scene-art";

export const TOTAL_CHAPTERS = 14;
type Copy = LandingZenithCopy;
const i = (n: number) => ({ ["--zl-i" as string]: n }) as CSSProperties;

/* 01 — Hero ────────────────────────────────────────────── */
export function CinematicHero({ copy }: { copy: Copy }) {
  const h = copy.hero;
  const t = copy.train.screen;
  const chipValues = [t.sport, t.workout, t.notConnected];
  return (
    <section className="zl-hero zl-grain" aria-labelledby="zl-hero-title" id="top" {...sceneAttrs("top")}>
      {/* The runner is the scene stage's first layer (scene-stage.tsx): the hero only adds its scrims. */}
      <div className="absolute inset-0 -z-10">
        <div className="zl-scrim-left absolute inset-0" />
        <div className="zl-scrim-bottom absolute inset-x-0 bottom-0 h-48" />
      </div>

      <div className="zl-wrap grid w-full grid-cols-1 items-center gap-12 pb-20 pt-32 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-8 lg:pb-24 lg:pt-36">
        <div className="zl-fit flex min-w-0 flex-col gap-7">
          <p className="zl-mono zl-fade-up flex flex-wrap items-center gap-x-3 gap-y-1 text-eos-on-surface-subtle" style={{ ["--zl-delay" as string]: "0.05s" } as CSSProperties}>
            <span className="text-eos-voltline">{h.eyebrow}</span>
            <span aria-hidden className="h-px w-6 bg-current opacity-40" />
            <span>{h.tagline}</span>
          </p>
          <h1 id="zl-hero-title" className="zl-display zl-h1" style={{ ["--zl-fit-chars" as string]: fitChars(h.line1, h.line2) } as CSSProperties}>
            <span className="zl-hero__line">
              <span>{h.line1}</span>
            </span>
            <span className="zl-hero__line text-eos-voltline">
              <span>{h.line2}</span>
            </span>
          </h1>
          <p className="zl-lead zl-fade-up" style={{ ["--zl-delay" as string]: "0.35s" } as CSSProperties}>
            {h.sub}
          </p>
          <div className="zl-fade-up flex flex-col gap-3 sm:flex-row sm:items-center" style={{ ["--zl-delay" as string]: "0.5s" } as CSSProperties}>
            <CtaLink href="/signup">{h.ctaPrimary}</CtaLink>
            <CtaLink href="#how" variant="ghost">
              {h.ctaSecondary}
            </CtaLink>
          </div>
        </div>

        <div className="relative mx-auto flex w-full justify-center">
          <div className="relative">
            <div className="zl-tilt" data-zl-tilt>
              <div className="zl-tilt__inner">
                <div className="zl-float">
                  <PhoneFrame label={`${copy.meta.preview}: ${copy.train.screen.title}`} width="clamp(15rem, 24vw, 20rem)" html={renderStatic(<TrainScreen copy={copy} />)} />
                </div>
              </div>
            </div>
            <ul className="pointer-events-none absolute inset-0 hidden sm:block" aria-label={copy.meta.preview}>
              {h.chips.map((label, n) => (
                <li
                  key={label}
                  className={cn(
                    "absolute",
                    n === 0 && "left-0 top-[12%] -translate-x-[72%]",
                    n === 1 && "right-0 top-[46%] translate-x-[72%]",
                    n === 2 && "bottom-[18%] left-0 -translate-x-[72%]"
                  )}
                >
                  <span
                    className="zl-chip zl-fade-up flex-col items-start gap-0.5 whitespace-nowrap rounded-2xl px-4 py-2.5"
                    style={{ ["--zl-delay" as string]: `${0.8 + n * 0.15}s` } as CSSProperties}
                  >
                    <span className="zl-mono flex items-center gap-2 text-[0.55rem] text-eos-on-surface-subtle">
                      <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", n === 2 ? "bg-eos-on-surface-subtle" : "bg-eos-voltline")} />
                      {label}
                    </span>
                    <span className="text-sm font-semibold text-eos-on-surface">{chipValues[n]}</span>
                  </span>
                </li>
              ))}
            </ul>
            <PreviewTag className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap">{copy.meta.preview}</PreviewTag>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex" aria-hidden>
        <span className="zl-mono text-[0.6rem] text-eos-on-surface-subtle">{h.scroll}</span>
        <span className="zl-scroll-cue" />
      </div>
    </section>
  );
}

/* 02 — Sports: one athlete, many sports — the index of the journey the stage plays behind the page ── */
export function SportsPrologue({ copy }: { copy: Copy }) {
  const s = copy.sports;
  const j = copy.journey;
  const count = REGISTERED_SPORTS.length;
  const chapterName: Partial<Record<LandingChapterId, string>> = {
    how: copy.feed.eyebrow,
    recovery: copy.recovery.eyebrow,
    train: copy.train.eyebrow,
    map: copy.map.eyebrow,
    nutrition: copy.nutrition.eyebrow,
    intelligence: copy.intelligence.eyebrow,
    ascend: copy.ascend.eyebrow
  };
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <section id="sports" className="zl-section" aria-labelledby="zl-sports-title" {...sceneAttrs("sports")}>
      <div className="zl-wrap flex flex-col gap-10">
        <SectionHeader
          index={2}
          total={TOTAL_CHAPTERS}
          eyebrow={s.eyebrow}
          id="zl-sports-title"
          title={
            <>
              {s.title[0]} <span className="text-eos-voltline">{s.title[1]}</span> {s.title[2]}
            </>
          }
        />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start" data-zl-reveal style={i(3)}>
          <div className="flex flex-col gap-4">
            <p className="zl-lead">{s.body}</p>
            <p className="zl-mono text-eos-voltline">{s.registry.replace("{count}", String(count))}</p>
          </div>
          <ul className="flex flex-wrap gap-2" aria-label={s.registry.replace("{count}", String(count))}>
            {REGISTERED_SPORTS.map((sport) => (
              <li key={sport.id} className="rounded-full border border-white/10 bg-eos-floor/60 px-3 py-1 text-xs text-eos-on-surface-muted">
                {sport.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-col gap-6" data-zl-reveal style={i(4)}>
          <p className="zl-arc zl-mono">
            {j.arc.map((phase, n) => (
              <Fragment key={phase}>
                <span className={cn(n === j.arc.length - 1 && "text-eos-voltline")}>{phase}</span>
                {n < j.arc.length - 1 ? (
                  <span aria-hidden className="zl-arc__arrow">
                    →
                  </span>
                ) : null}
              </Fragment>
            ))}
          </p>
          <ol className="zl-journey" aria-label={j.index}>
            {SPORT_HANDOFFS.map((stop, n) => {
              const ch = copy.sports.chapters[stop.scene as keyof typeof copy.sports.chapters];
              return (
                <li key={stop.chapter} className="zl-journey__stop" style={{ ["--zl-scene-accent" as string]: SCENE_ACCENT[stop.scene] } as CSSProperties}>
                  <a href={`#${stop.chapter}`} className="zl-journey__link zl-fit">
                    <span className="zl-mono text-eos-on-surface-subtle">
                      <span className="zl-journey__index">{pad(n + 1)}</span> · {ch.sport}
                    </span>
                    <span className="zl-display zl-journey__word" style={{ ["--zl-fit-chars" as string]: ch.word.length } as CSSProperties}>
                      {ch.word}
                    </span>
                    <span className="text-sm text-eos-on-surface-muted">
                      <span aria-hidden>→ </span>
                      {chapterName[stop.chapter]}
                    </span>
                  </a>
                </li>
              );
            })}
            <li className="zl-journey__stop zl-journey__stop--summit" style={{ ["--zl-scene-accent" as string]: SCENE_ACCENT.summit } as CSSProperties}>
              <a href="#start" className="zl-journey__link zl-fit">
                <span className="zl-mono text-eos-on-surface-subtle">
                  <span className="zl-journey__index">{pad(SPORT_HANDOFFS.length + 1)}</span> · {j.arc[3]}
                </span>
                <span className="zl-display zl-journey__word text-eos-voltline" style={{ ["--zl-fit-chars" as string]: 11 } as CSSProperties}>
                  FitConnect™
                </span>
                <span className="text-sm text-eos-on-surface-muted">
                  <span aria-hidden>→ </span>
                  {copy.final.line1} {copy.final.line2}
                </span>
              </a>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}

/* 03 — Feed ────────────────────────────────────────────── */
export function FeedStory({ copy, lang }: { copy: Copy; lang: Lang }) {
  const f = copy.feed;
  const icons = [CalendarCheck2, Users, CircleOff];
  return (
    <section id="how" className="zl-section" aria-labelledby="zl-feed-title" {...sceneAttrs("how")}>
      <div className="zl-wrap grid items-center gap-16 lg:grid-cols-2">
        <div className="order-2 flex justify-center lg:order-1" data-zl-reveal>
          <div className="relative">
            <div aria-hidden className="absolute -inset-16 rounded-full bg-eos-voltline/10 blur-[90px]" />
            <PhoneFrame label={`${copy.meta.preview}: ${f.screen.title}`} width="clamp(15rem, 26vw, 19.5rem)" src={screenSrc(lang, "feed")} />
            <PreviewTag className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap">{copy.meta.preview}</PreviewTag>
          </div>
        </div>
        <div className="order-1 flex flex-col gap-10 lg:order-2">
          <SectionHeader index={3} total={TOTAL_CHAPTERS} eyebrow={f.eyebrow} title={f.title} body={f.body} id="zl-feed-title" />
          <ul className="flex flex-col gap-5">
            {f.points.map((p, n) => {
              const Icon = icons[n];
              return (
                <li key={p} className="flex items-start gap-4 border-t border-white/[0.08] pt-5" data-zl-reveal style={i(n + 3)}>
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-eos-voltline" aria-hidden />
                  <span className="text-eos-on-surface-muted">{p}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* 04 — Readiness & recovery (interactive: connect / disconnect a source — see islands.tsx) ── */
export function RecoveryStory({ copy }: { copy: Copy }) {
  const r = copy.recovery;
  return (
    <section id="recovery" className="zl-section" aria-labelledby="zl-recovery-title" {...sceneAttrs("recovery")}>
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/3 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-eos-telemetry/[0.07] blur-[120px]" />
      <div className="zl-wrap relative">
        <SectionHeader index={4} total={TOTAL_CHAPTERS} eyebrow={r.eyebrow} title={r.title} body={r.body} id="zl-recovery-title" align="center" accent="telemetry" />
        <RecoveryDemo
          r={{ steps: r.steps, ringLabel: r.ringLabel, connected: r.connected, notConnected: r.notConnected, notConnectedBody: r.notConnectedBody }}
          example={copy.meta.example}
          outputTitle={copy.intelligence.outputTitle}
        />
        <p className="mx-auto mt-12 max-w-2xl text-center text-sm text-eos-on-surface-subtle">{r.footnote}</p>
      </div>
    </section>
  );
}

/* 05 — Train (pinned on desktop: the phone grows, session blocks slide in) ── */
export function TrainStory({ copy, lang }: { copy: Copy; lang: Lang }) {
  const t = copy.train;
  const blocks = t.blocks.map((b, n) => ({ ...b, at: 0.15 + n * 0.2 }));
  return (
    <section id="train" aria-labelledby="zl-train-title" className="relative" {...sceneAttrs("train")}>
      <div className="zl-train__track zl-scrub" data-zl-scrub="sticky">
        <div className="zl-train__stage py-[clamp(6rem,12vw,10rem)] lg:py-0">
          <div className="zl-wrap grid items-center gap-16 lg:grid-cols-2">
            <div className="flex flex-col gap-10">
              <SectionHeader index={5} total={TOTAL_CHAPTERS} eyebrow={t.eyebrow} title={t.title} body={t.body} id="zl-train-title" />
              <ul className="flex flex-col gap-4">
                {t.points.map((p, n) => (
                  <li key={p} className="flex items-center gap-4 text-eos-on-surface-muted" data-zl-reveal style={i(n + 3)}>
                    <Sparkles className="h-4 w-4 shrink-0 text-eos-voltline" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
              <CtaLink href="/signup" className="self-start">
                {copy.hero.ctaPrimary}
              </CtaLink>
            </div>
            <div className="relative flex justify-center">
              <div aria-hidden className="absolute inset-0 m-auto h-[70%] w-[70%] rounded-full bg-eos-voltline/[0.08] blur-[100px]" />
              <div className="zl-train__phone relative">
                <PhoneFrame label={`${copy.meta.preview}: ${t.screen.title}`} width="clamp(15rem, 25vw, 20rem)" src={screenSrc(lang, "train")} />
              </div>
              <ul className="absolute right-0 top-[18%] hidden flex-col gap-3 xl:flex" aria-label={t.screen.today}>
                {blocks.map((b) => (
                  <li key={b.label} className="zl-train__card zl-chip gap-3 px-4 py-3" style={{ ["--zl-at" as string]: b.at } as CSSProperties}>
                    <Radio className="h-4 w-4 text-eos-voltline" aria-hidden />
                    <span className="text-sm font-semibold">{b.label}</span>
                    <span className="zl-mono text-[0.6rem] text-eos-on-surface-subtle">{b.meta}</span>
                  </li>
                ))}
              </ul>
              <PreviewTag className="absolute -bottom-8 left-1/2 -translate-x-1/2">{copy.meta.preview}</PreviewTag>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
