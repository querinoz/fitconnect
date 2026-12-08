export type ThemeId = "voltline" | "pulse" | "tide" | "solar" | "aurora";

export type ThemeTokens = Record<
  "--volt-300" | "--volt-400" | "--volt-500" | "--volt-600" | "--volt-glow",
  string
>;

export type Theme = {
  id: ThemeId;
  label: string;
  description: string;
  tokens: ThemeTokens;
};

/** Voltline is the only accent. Themes may not repaint --volt-* . */
export const VOLTLINE_LOCKED_TOKENS: ThemeTokens = {
  "--volt-300": "#E4FF66",
  "--volt-400": "#D6FF33",
  "--volt-500": "#C8FF00",
  "--volt-600": "#A3D600",
  "--volt-glow": "rgba(200,255,0,.45)"
};

export const THEMES: Record<ThemeId, Theme> = {
  voltline: {
    id: "voltline",
    label: "Voltline",
    description: "Lima elétrica #C8FF00 sobre o Floor. O acento não muda.",
    tokens: { ...VOLTLINE_LOCKED_TOKENS }
  },
  pulse: {
    id: "pulse",
    label: "Pulse",
    description: "O acento permanece Voltline #C8FF00.",
    tokens: { ...VOLTLINE_LOCKED_TOKENS }
  },
  tide: {
    id: "tide",
    label: "Tide",
    description: "Tide já não pinta o acento de azul-petróleo. Voltline #C8FF00 fica.",
    tokens: { ...VOLTLINE_LOCKED_TOKENS }
  },
  solar: {
    id: "solar",
    label: "Solar",
    description: "O acento permanece Voltline #C8FF00.",
    tokens: { ...VOLTLINE_LOCKED_TOKENS }
  },
  aurora: {
    id: "aurora",
    label: "Aurora",
    description: "O acento permanece Voltline #C8FF00.",
    tokens: { ...VOLTLINE_LOCKED_TOKENS }
  }
};

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
export const DEFAULT_THEME: ThemeId = "voltline";

export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === "string" && v in THEMES;
}
