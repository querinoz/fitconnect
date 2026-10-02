import type { Lang } from "@/lib/i18n/types";
import { landingZenithDe } from "./copy-de";
import { landingZenithEn } from "./copy-en";
import { landingZenithEs } from "./copy-es";
import { landingZenithFr } from "./copy-fr";
import { landingZenithIt } from "./copy-it";
import { landingZenithPt } from "./copy-pt";
import type { LandingZenithCopy } from "./copy-types";

/**
 * Landing copy, resolved on the server. The landing chapters are Server Components, so this map
 * never reaches the browser: only the few strings a client island needs are passed to it as props.
 */
export const LANDING_COPY: Record<Lang, LandingZenithCopy> = {
  en: landingZenithEn,
  pt: landingZenithPt,
  es: landingZenithEs,
  fr: landingZenithFr,
  de: landingZenithDe,
  it: landingZenithIt
};

export function getLandingCopy(lang: Lang): LandingZenithCopy {
  return LANDING_COPY[lang] ?? landingZenithEn;
}
