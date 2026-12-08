export type ZenithTheme = {
  id: string;
  floor: string;
  carbon: string;
  accent: string;
  iris: string;
  telemetry: string;
  font: string;
};

/** Official FitConnect host theme. Other products pass their own ZenithTheme. */
export const FITCONNECT_THEME: ZenithTheme = {
  id: "fitconnect",
  floor: "#070B14",
  carbon: "#111827",
  accent: "#C8FF00",
  iris: "#6C63FF",
  telemetry: "#3CD7FF",
  font: "Inter"
};

/** Neutral licensee preview. It is not a second product palette. */
export const STUDIO_THEME: ZenithTheme = {
  id: "studio",
  floor: "#121411",
  carbon: "#1C1F1A",
  accent: "#E7E2D6",
  iris: "#8C7B6B",
  telemetry: "#C4B8A5",
  font: "Inter"
};

export function themeStyle(theme: ZenithTheme): Record<string, string> {
  return {
    "--zenith-floor": theme.floor,
    "--zenith-carbon": theme.carbon,
    "--zenith-accent": theme.accent,
    "--zenith-iris": theme.iris,
    "--zenith-telemetry": theme.telemetry,
    "--zenith-font": theme.font
  };
}
