/**
 * Elite Surface type scale (Zenith redesign 2026-10-08, Canva design 13 "PERSONA design system").
 *
 * Family: Inter for every role (owner decision 7, OWNER_DECISIONS_2026-10-08.md).
 * The role names stay ("display" / "body" / "mono") so the Kotlin generator and
 * call sites keep working; "mono" now means Inter with tabular figures (tnum),
 * used for numerics and telemetry, not a separate monospace face.
 * Sizes in sp; weight 400-700; tracking in sp.
 */
export const TYPE_TOKENS = {
  displayXl: { size: 40, lineHeight: 44, weight: 700, tracking: -0.8, family: "display" },
  displayL: { size: 32, lineHeight: 36, weight: 700, tracking: -0.64, family: "display" },
  headline: { size: 24, lineHeight: 32, weight: 600, tracking: -0.24, family: "display" },
  title: { size: 20, lineHeight: 28, weight: 600, tracking: -0.2, family: "body" },
  subtitle: { size: 16, lineHeight: 22, weight: 500, tracking: 0, family: "body" },
  body: { size: 15, lineHeight: 22, weight: 400, tracking: 0, family: "body" },
  caption: { size: 12, lineHeight: 16, weight: 500, tracking: 0.1, family: "body" },
  overline: { size: 11, lineHeight: 14, weight: 600, tracking: 1, family: "body" },
  metric: { size: 28, lineHeight: 32, weight: 600, tracking: -0.4, family: "mono" },
  metricHero: { size: 52, lineHeight: 52, weight: 600, tracking: -1.2, family: "mono" },
  monospace: { size: 13, lineHeight: 18, weight: 500, tracking: 0, family: "mono" },
} as const;

/** Font family per role, same on web (next/font Inter) and Android (res/font inter_*). */
export const FONT_FAMILY_TOKENS = {
  display: "Inter",
  body: "Inter",
  mono: "Inter",
} as const;

export type TypeToken = (typeof TYPE_TOKENS)[keyof typeof TYPE_TOKENS];
