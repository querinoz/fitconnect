import Link from "next/link";
import { Check, Crown, ShieldCheck, UserRound } from "lucide-react";
import type { CSSProperties } from "react";
import { BrandLockup } from "@/components/brand/brand-lockup";
import type { LandingZenithCopy } from "@/lib/landing/copy-types";
import { WORLD_CYCLE, type JourneySceneId } from "@/lib/landing/scene-journey";
import { LANDING_SCENES } from "@/lib/landing/sport-scenes";
import { screenSrc } from "@/lib/landing/screen-fragments";
import { cn } from "@/lib/utils";
import type { Lang } from "@/lib/i18n/types";
import { CoachScopes, DeviceTabs, LandingLangPicker, WorldPause } from "./islands";
import { CtaLink, fitChars, PhoneFrame, PreviewTag, sceneAttrs, SectionHeader, WatchFrame } from "./primitives";
import { SCENE_ACCENT, sceneArtSrc } from "./scene-art";
import { TOTAL_CHAPTERS } from "./sections-open";

type Copy = LandingZenithCopy;
const i = (n: number) => ({ ["--zl-i" as string]: n }) as CSSProperties;

/* 10 — Ascend (the rail fills as you scroll) ───────────── */
export function AscendStory({ copy, lang }: { copy: Copy; lang: Lang }) {
  const a = copy.ascend;
  return (
    <section id="ascend" className="zl-section overflow-hidden" aria-labelledby="zl-ascend-title" {...sceneAttrs("ascend")}>
      <div className="zl-scrim-left absolute inset-0" aria-hidden />
      <div className="zl-wrap relative grid items-center gap-16 lg:grid-cols-2">
        <div className="flex flex-col gap-12">
          <SectionHeader index={10} total={TOTAL_CHAPTERS} eyebrow={a.eyebrow} title={a.title} body={a.body} id="zl-ascend-title" />
          <ol className="zl-scrub relative flex flex-col-reverse gap-8 pl-10" data-zl-scrub="pass" aria-label={a.eyebrow}>
            <span aria-hidden className="absolute bottom-2 left-[0.6rem] top-2 w-px bg-white/10" />
            <span aria-hidden className="zl-rail__fill absolute bottom-2 left-[0.6rem] top-2 w-px origin-bottom bg-eos-voltline" style={{ transformOrigin: "bottom" }} />
            {a.milestones.map((ms, n) => {
              const last = n === a.milestones.length - 1;
              return (
                <li key={ms.title} className="relative" data-zl-reveal style={i(n)}>
                  <span
                    aria-hidden
                    className={cn(
                      "absolute -left-10 top-1 flex h-5 w-5 items-center justify-center rounded-full border",
                      last ? "border-eos-voltline bg-eos-floor" : "border-eos-voltline bg-eos-voltline text-eos-floor"
                    )}
                  >
                    {last ? null : <Check className="h-3 w-3" />}
                  </span>
                  <p className={cn("font-display text-xl font-bold", last && "text-eos-voltline")}>{ms.title}</p>
                  <p className="zl-mono mt-1 text-[0.6rem] text-eos-on-surface-subtle">{ms.meta}</p>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="relative flex justify-center" data-zl-reveal style={i(2)}>
          <PhoneFrame label={`${copy.meta.preview}: Ascend`} width="clamp(15rem, 25vw, 19rem)" src={screenSrc(lang, "ascend")} />
          <PreviewTag className="absolute -bottom-6 left-1/2 -translate-x-1/2">{copy.meta.preview}</PreviewTag>
        </div>
      </div>
    </section>
  );
}

/* 11 — Coach (scopes are an interactive consent demo — islands.tsx) ──── */
export function CoachStory({ copy }: { copy: Copy }) {
  const c = copy.coach;
  return (
    <section id="coach" className="zl-section" aria-labelledby="zl-coach-title" {...sceneAttrs("coach")}>
      <div className="zl-wrap grid items-start gap-16 lg:grid-cols-2">
        <div className="flex flex-col gap-10">
          <SectionHeader index={11} total={TOTAL_CHAPTERS} eyebrow={c.eyebrow} title={c.title} body={c.body} id="zl-coach-title" accent="iris" />
          <ul className="flex flex-col gap-4">
            {c.points.map((p, n) => (
              <li key={p} className="flex items-start gap-4 border-t border-white/[0.08] pt-4 text-eos-on-surface-muted" data-zl-reveal style={i(n + 3)}>
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-eos-iris-soft" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[2rem] border border-white/[0.08] bg-[var(--zl-card)] p-6 sm:p-8" data-zl-reveal style={i(2)}>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-eos-surface-container-high">
                <UserRound className="h-6 w-6" aria-hidden />
              </span>
              <span className="font-semibold">{c.athlete}</span>
            </div>
            <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-eos-voltline via-eos-iris to-eos-iris-soft" />
            <div className="flex items-center gap-3">
              <span className="font-semibold">{c.coach}</span>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-eos-iris/20 text-eos-iris-soft">
                <Crown className="h-5 w-5" aria-hidden />
              </span>
            </div>
          </div>
          <p className="mt-4 inline-flex rounded-full border border-eos-iris/40 px-3 py-1 text-xs text-eos-iris-soft">{c.badge}</p>
          <CoachScopes scopes={c.scopes} shared={c.shared} private={c.private} />
          <PreviewTag className="mt-6">{copy.meta.preview}</PreviewTag>
        </div>
      </div>
    </section>
  );
}

/* 12 — Device showcase (tabs switch every screen — islands.tsx; screens are static fragments) ── */
export function DeviceShowcase({ copy, lang }: { copy: Copy; lang: Lang }) {
  const d = copy.devices;
  return (
    <section id="devices" className="zl-section" aria-labelledby="zl-devices-title" {...sceneAttrs("devices")}>
      <div className="zl-wrap">
        <SectionHeader index={12} total={TOTAL_CHAPTERS} eyebrow={d.eyebrow} title={d.title} body={d.body} id="zl-devices-title" align="center" />
        <DeviceTabs
          lang={lang}
          initial="train"
          preview={copy.meta.preview}
          tablist={d.tablist}
          tabs={d.tabs}
          watch={<WatchFrame label={`${copy.meta.preview}: Wear OS`} src={screenSrc(lang, "watch")} />}
        />
        <p className="zl-mono mt-20 text-center text-eos-on-surface-subtle">{d.platforms}</p>
        <div className="mt-4 flex justify-center">
          <PreviewTag>{copy.meta.preview}</PreviewTag>
        </div>
      </div>
    </section>
  );
}

/* 13 — World of sport: the climax. While it crosses the screen the stage runs through every sport,
   faster and faster, into the summit (scene-engine.ts); the giant word morphs with it. The filmstrip
   is pausable (WCAG 2.2.2 — islands.tsx). ── */
export function SportWorld({ copy }: { copy: Copy }) {
  const w = copy.world;
  const word = (scene: JourneySceneId) => (scene === "summit" ? "FitConnect™" : copy.sports.chapters[scene].word);
  return (
    <section id="world" className="zl-section zl-world overflow-hidden" aria-labelledby="zl-world-title" data-zl-world-cycle {...sceneAttrs("world")}>
      <div className="zl-wrap flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <SectionHeader index={13} total={TOTAL_CHAPTERS} eyebrow={w.eyebrow} title={w.title} body={w.body} id="zl-world-title" className="w-full md:flex-1" />
        <WorldPause pause={w.pause} play={w.play} />
      </div>
      <p className="zl-world__now zl-wrap zl-fit" aria-hidden>
        {WORLD_CYCLE.map((scene) => (
          <span
            key={scene}
            data-zl-word={scene}
            className={cn("zl-display", scene === "summit" && "zl-world__final text-eos-voltline")}
            style={{ ["--zl-scene-accent" as string]: SCENE_ACCENT[scene], ["--zl-fit-chars" as string]: word(scene).length } as CSSProperties}
          >
            {word(scene)}
          </span>
        ))}
      </p>
      <div className="mt-14" aria-hidden>
        {/* One set of cards; islands.tsx clones it once for the seamless loop (and not under reduced motion). */}
        <div className="zl-strip" data-paused="false">
          {LANDING_SCENES.map((scene) => (
            <div key={scene.id} className="zl-fit relative h-[22rem] w-[17rem] shrink-0 overflow-hidden rounded-3xl border border-white/[0.06] sm:h-[26rem] sm:w-[20rem]">
              {/* eslint-disable-next-line @next/next/no-img-element -- static SVG route, no optimizer needed */}
              <img src={sceneArtSrc(scene.id)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full" />
              <div className="zl-scrim-bottom absolute inset-0" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="zl-display whitespace-nowrap" style={{ fontSize: `min(3rem, ${(100 / (copy.sports.chapters[scene.id].word.length * 1.35)).toFixed(2)}cqw)` }}>
                  {copy.sports.chapters[scene.id].word}
                </p>
                <p className="zl-mono mt-2 text-[0.6rem] text-eos-on-surface-subtle">{copy.sports.chapters[scene.id].sport}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 14 — Final CTA ───────────────────────────────────────── */
export function FinalCta({ copy, lang }: { copy: Copy; lang: Lang }) {
  const f = copy.final;
  return (
    <section id="start" className="zl-grain relative flex min-h-[90svh] items-center overflow-hidden" aria-labelledby="zl-final-title" data-zl-inview {...sceneAttrs("start")}>
      {/* One final athlete (the summit — every sport's line ends here) + the product + the CTA. */}
      <div className="zl-scrim-left absolute inset-0" aria-hidden />
      <div className="zl-wrap relative grid items-center gap-14 py-28 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
      <div className="zl-fit flex min-w-0 flex-col gap-8">
        <p className="zl-mono text-eos-on-surface-subtle" data-zl-reveal>
          <span className="text-eos-voltline">14</span> · FitConnect™
        </p>
        <h2 id="zl-final-title" className="zl-display zl-h1" data-zl-reveal style={{ ...i(1), ["--zl-fit-chars" as string]: fitChars(f.line1, f.line2) } as CSSProperties}>
          <span className="block">{f.line1}</span>
          <span className="block text-eos-voltline">{f.line2}</span>
        </h2>
        <p className="zl-lead" data-zl-reveal style={i(2)}>
          {f.sub}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row" data-zl-reveal style={i(3)}>
          <CtaLink href="/signup">{f.ctaPrimary}</CtaLink>
          <CtaLink href="#sports" variant="ghost">
            {f.ctaSecondary}
          </CtaLink>
        </div>
      </div>
      <div className="relative mx-auto hidden justify-center sm:flex" data-zl-reveal style={i(2)}>
        <div aria-hidden className="absolute inset-0 m-auto h-[70%] w-[70%] rounded-full bg-eos-voltline/[0.08] blur-[100px]" />
        <PhoneFrame label={`${copy.meta.preview}: ${copy.train.screen.title}`} width="clamp(14rem, 19vw, 17rem)" src={screenSrc(lang, "train")} />
        <PreviewTag className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap">{copy.meta.preview}</PreviewTag>
      </div>
      </div>
    </section>
  );
}

/* Footer ─────────────────────────────────────────────── */
export function ZenithFooter({ copy, lang }: { copy: Copy; lang: Lang }) {
  const f = copy.footer;
  const l = f.links;
  const cols: { title: string; links: [string, string][] }[] = [
    { title: f.product, links: [[l.feed, "/feed"], [l.train, "/train"], [l.map, "/map"], [l.nutrition, "/nutrition"], [l.pricing, "/pricing"]] },
    { title: f.sports, links: [[l.programs, "/programs"], [l.coaches, "/discover"], [l.methodology, "/methodology"]] },
    { title: f.company, links: [[l.investors, "/investors"], [l.signIn, "/signin"]] },
    { title: f.legal, links: [[l.privacy, "/privacy"], [l.terms, "/terms"]] }
  ];
  return (
    <footer className="border-t border-white/[0.06] bg-eos-floor">
      <div className="zl-wrap grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(4,minmax(0,1fr))]">
        <div className="flex flex-col gap-4">
          <BrandLockup href="/" layout="inline" logoSize={30} textSize={15} />
          <p className="zl-mono text-[0.6rem] text-eos-on-surface-subtle">{f.tagline}</p>
          <div className="mt-2 w-fit">
            <LandingLangPicker lang={lang} label={copy.meta.languageMenu} listLabel={copy.meta.selectLanguage} />
          </div>
        </div>
        {cols.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="zl-mono text-[0.6rem] text-eos-on-surface-subtle">{col.title}</p>
            <ul className="mt-4 flex flex-col gap-1">
              {col.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} prefetch={false} className="inline-flex min-h-11 items-center text-sm text-eos-on-surface-muted transition-colors hover:text-eos-on-surface">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/[0.06]">
        <p className="zl-wrap py-6 text-xs text-eos-on-surface-subtle">
          © {new Date().getFullYear()} FitConnect™. {f.rights}
        </p>
      </div>
    </footer>
  );
}
