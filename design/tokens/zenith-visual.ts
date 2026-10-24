/**
 * Zenith visual tokens derived from Canva reference (design/reference/canva-zenith-reference.jpg).
 * Canonical EOS hues preserved — this layer adds layout/surface measurements for pixel parity.
 */
export const ZENITH_VISUAL = {
  color: {
    floor: "#070B14",
    surface0: "#090F19",
    surface1: "#0D1522",
    surface2: "#111A27",
    surface3: "#172234",
    borderSubtle: "#1A293B",
    borderDefault: "#26384D",
    /** C8: spec status colours for general state; Connect #00DDB4 stays the brand accent, SOS #FF3A5C stays SOS-only (decision 5). */
    success: "#43D9A3",
    warning: "#FFC857",
    danger: "#FF647C",
    /** Overlay glass only (decision 30), opaque fallback = surface1. */
    overlayGlass: "rgba(13,21,34,0.88)",
    voltline: "#C8FF00",
    iris: "#6C63FF",
    telemetry: "#3CD7FF",
    textPrimary: "#FFFFFF",
    textSecondary: "rgba(255,255,255,0.70)",
    textMuted: "rgba(255,255,255,0.45)",
    glassFill: "rgba(255,255,255,0.06)",
    glassBorder: "rgba(255,255,255,0.10)",
    glassElevated: "rgba(255,255,255,0.09)",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    "2xl": 32,
    screenX: 16,
  },
  radius: {
    xs: 6,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    "2xl": 24,
    pill: 9999,
    /** Standard card = 16 (decision 8 + Zenith spec 3.4, C4 resolved 2026-10-24). */
    card: 16,
    /** Hero cards and bottom sheets = 20; 24 only for large modals. */
    sheet: 20,
    modal: 24,
    fab: 9999,
  },
  blur: {
    sm: 12,
    md: 20,
    lg: 28,
  },
  nav: {
    /** Opaque bar (decision 30): 68px content row + safe area, #090F19, top divider #1A293B. */
    dockHeight: 68,
    barBackground: "#090F19",
    barDivider: "#1A293B",
    /** Centre TRAIN: 52px disc, 56x56 minimum hit area. */
    trainDiameter: 52,
    trainHit: 56,
    fabSize: 56,
    fabOffsetY: -14,
    iconSize: 22,
    labelSize: 10,
  },
  button: {
    primaryHeight: 48,
    chipHeight: 32,
  },
  motion: {
    fast: 120,
    standard: 220,
    slow: 360,
  },
  typography: {
    screenTitle: { size: 22, weight: 700, tracking: "0.04em" },
    sectionLabel: { size: 11, weight: 600, tracking: "0.14em" },
    cardTitle: { size: 16, weight: 650 },
    metric: { size: 28, weight: 700 },
    body: { size: 14, weight: 400 },
    caption: { size: 12, weight: 400 },
  },
} as const;

export type ZenithVisual = typeof ZENITH_VISUAL;
