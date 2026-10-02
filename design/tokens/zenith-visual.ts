/**
 * Zenith visual tokens derived from Canva reference (design/reference/canva-zenith-reference.jpg).
 * Canonical EOS hues preserved — this layer adds layout/surface measurements for pixel parity.
 */
export const ZENITH_VISUAL = {
  color: {
    floor: "#070B14",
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
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    pill: 9999,
    card: 20,
    sheet: 24,
    fab: 9999,
  },
  blur: {
    sm: 12,
    md: 20,
    lg: 28,
  },
  nav: {
    dockHeight: 68,
    fabSize: 64,
    fabOffsetY: -28,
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
