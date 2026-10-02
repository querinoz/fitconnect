import "./zenith-landing.css";
import type { Lang } from "@/lib/i18n/types";
import { getLandingCopy } from "@/lib/landing/copy";
import { LangSync } from "./islands";
import { LandingRoot } from "./landing-root";
import { SceneStage, SceneThread } from "./scene-stage";
import { CinematicHero, FeedStory, RecoveryStory, SportsPrologue, TrainStory } from "./sections-open";
import { EcosystemStory, IntelligenceStory, MapStory, NutritionStory } from "./sections-core";
import { AscendStory, CoachStory, DeviceShowcase, FinalCta, SportWorld, ZenithFooter } from "./sections-close";
import { ZenithNav } from "./zenith-nav";

/**
 * FitConnect™ Zenith — cinematic landing (design/landing/DIRECTION.md).
 * STORY → MOTION → PRODUCT → DATA → ATHLETE → ECOSYSTEM → ACTION, in 14 chapters, over one scene
 * stage: one athlete → many sports → one intelligence → one ecosystem → FitConnect™.
 *
 * A Server Component: the copy for `lang` is resolved here and never shipped as a client bundle.
 * Only the islands (nav, demos, tabs, language sync) and the two engines in `LandingRoot` hydrate.
 */
export function ZenithLanding({ lang }: { lang: Lang }) {
  const copy = getLandingCopy(lang);
  return (
    <LandingRoot>
      <LangSync lang={lang} />
      <SceneStage />
      <ZenithNav nav={copy.nav} skipToContent={copy.meta.skipToContent} />
      <main id="main">
        <CinematicHero copy={copy} />
        <SportsPrologue copy={copy} />
        <FeedStory copy={copy} lang={lang} />
        <RecoveryStory copy={copy} />
        <TrainStory copy={copy} lang={lang} />
        <MapStory copy={copy} />
        <NutritionStory copy={copy} lang={lang} />
        <IntelligenceStory copy={copy} />
        <EcosystemStory copy={copy} />
        <AscendStory copy={copy} lang={lang} />
        <CoachStory copy={copy} />
        <DeviceShowcase copy={copy} lang={lang} />
        <SportWorld copy={copy} />
        <FinalCta copy={copy} lang={lang} />
      </main>
      <ZenithFooter copy={copy} lang={lang} />
      <SceneThread copy={copy} />
    </LandingRoot>
  );
}
