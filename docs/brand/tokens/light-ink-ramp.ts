/**
 * LIGHT_INK_TOKENS — derived light-surface ramp for FitConnect.
 *
 * Every core accent FAILS WCAG AA as text on the light paper surface (#E4E1EE):
 *   voltline 1.09:1 · telemetry 1.32:1 · connect 1.36:1 · performance 1.35:1
 *   recovery 1.42:1 · alert 2.71:1 · iris 3.35:1
 *
 * These values keep the SAME HUE, darkened until each measures >= 4.5:1 on
 * #E4E1EE. Use them on every light surface: email, print, partner decks,
 * light-mode store assets, PDF exports.
 *
 * Voltline as a SURFACE FILL is still allowed on light, with onVolt (#0F1400)
 * ink on top — that pair measures 15.85:1.
 *
 * Derived 2026-09 · recompute if any core hue changes.
 */
export const LIGHT_INK_TOKENS = {
  /** paper surface these are measured against */
  lightFloor: "#e4e1ee",
  lightSurface: "#f3f1f8",

  /** 4.55:1 on #E4E1EE — CTA text, links, emphasis on light */
  voltInk: "#566d00",
  /** 4.53:1 — focus, secondary emphasis on light */
  irisInk: "#4f44ff",
  /** 4.53:1 — live data, info on light */
  telemetryInk: "#006e8b",
  /** 4.51:1 — trust, coach on light */
  connectInk: "#00735e",
  /** 4.53:1 — success on light */
  performanceInk: "#00744b",
  /** 4.51:1 — warning on light */
  recoveryInk: "#8c5b00",
  /** 4.50:1 — danger on light */
  alertInk: "#cd0023",
} as const;

export type LightInkTokens = typeof LIGHT_INK_TOKENS;
