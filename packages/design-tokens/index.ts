export { MOTION_TOKENS } from "./motion";
export {
  resolveEffectiveReduced,
  parseStoredMotion,
  MOTION_STORAGE_KEY,
  type MotionPreference
} from "./src/motion-policy";
export {
  SPACING_TOKENS,
  RADIUS_TOKENS,
  ELEVATION_TOKENS,
  OPACITY_TOKENS,
  BORDER_TOKENS,
  GLASS_TOKENS,
  ATMOSPHERE_TOKENS,
  INSTRUMENT_TOKENS,
  DEPTH_TOKENS,
} from "./layout";
export { MOTION_TIMING_TOKENS } from "./motion";
export { TYPE_TOKENS, FONT_FAMILY_TOKENS, type TypeToken } from "./typography";
export { SEMANTIC_TOKENS, CHART_TOKENS, RING_TOKENS, GRADIENT_TOKENS } from "./semantic";

/**
 * COLOR_TOKENS — cross-platform single source of truth for FitConnect colours.
 *
 * These values mirror the CSS variables in elite-os.css :root {}.
 * Web uses CSS vars directly; mobile (React Native) imports this object.
 * Any colour change must be reflected in BOTH this object AND elite-os.css.
 */
export const COLOR_TOKENS = {
  // ── Floor & Surface ──────────────────────────────────────────────────────
  floor: "#070b14",
  carbon: "#111827",
  elevated: "#151b2d",
  surface: "#13121b",
  surfaceContainer: "#1f1f28",
  surfaceContainerHigh: "#2a2933",
  surfaceContainerHighest: "#35343e",
  instrumentFace: "#0a0e15",
  instrumentBezel: "#161a22",
  instrumentGroove: "#05070b",
  instrumentTrack: "#1a2028",
  onVolt: "#0f1400",
  instrumentMuted: "#8a93a0",

  // Neumorphic mold layer (OLED-dark soft UI) — distinct from --eos-surface glass stack.
  moldSurface: "#0d1321",
  neuHighlightEdge: "#161f34",
  neuShadowDeep: "#020408",
  neuMuted: "#8a99ad",

  // Progression only — never on HRV / strain / ring. ATIVO = telemetry, ELITE = voltline, FORTE = recovery.
  patentSteel: "#7a8899",
  onPatentSteel: "#14191f",
  patentMint: "#2fe3a0",
  onPatentMint: "#04241a",
  onPatentAmber: "#241700",
  patentLegend: "#b44bff",
  onPatentLegend: "#1b0729",
  onPatentCyan: "#04222b",
  patentEmber: "#ff8a3d",

  // ── Brand: Volt (primary CTA / athlete identity) ──────────────────────────
  voltline: "#c8ff00",
  voltlineDim: "rgba(200, 255, 0, 0.12)",
  voltlineGlow: "rgba(200, 255, 0, 0.4)",
  volt300: "#d4ff4d",
  volt400: "#d0ff33",
  volt600: "#a8d700",

  // ── Secondary: Iris (focus / interactive) ────────────────────────────────
  iris: "#6c63ff",
  irisSoft: "#c4c0ff",
  irisGlow: "rgba(108, 99, 255, 0.35)",

  // ── Telemetry & Data (coach, live data, integrations) ────────────────────
  telemetry: "#3cd7ff",
  telemetryDim: "rgba(60, 215, 255, 0.12)",

  // ── Connect / Trust (teal, secondary accent) ──────────────────────────────
  connect: "#00ddb4",
  connectDim: "rgba(0, 221, 180, 0.1)",

  // ── Semantic ──────────────────────────────────────────────────────────────
  performance: "#00e090",
  recovery: "#ffb020",
  alert: "#ff3a5c",
  cyan: "#00bfff",

  // ── Chart series (ADR-011 / dataviz) ──────────────────────────────────────
  // As hues canonicas a brilho pleno REPROVAM a banda de lightness OKLCH do modo
  // escuro (L 0.48-0.67) quando usadas como series de grafico: voltline mede 0.928,
  // telemetry 0.817, connect 0.800. Pior ainda, connect vs telemetry medem DeltaE 11.7
  // para VISAO NORMAL -- abaixo do piso de 15, ou seja, indistinguiveis mesmo sem
  // daltonismo.
  //
  // Estes passos mantem a MESMA hue, dessaturada para dentro da banda. Validado 5/5:
  //   validate_palette.js "#00A2C4,#7EA200,#7F80FF,#C38400" --mode dark --surface "#0A0E15"
  //   pior par adjacente DeltaE 20.3 (protan) / 8.1 (tritan) / 21.3 (normal)
  //
  // Volt pleno fica reservado ao numero heroi e ao CTA -- um por ecra.
  // telemetry-700
  chartSeries1: "#00a2c4",
  // voltline-700
  chartSeries2: "#7ea200",
  // iris-500
  chartSeries3: "#7f80ff",
  // recovery-700
  chartSeries4: "#c38400",

  // Sequencial -- uma so hue (telemetry), claro->escuro. Para magnitude.
  chartSeq1: "#003947",
  chartSeq2: "#00566a",
  chartSeq3: "#00758e",
  chartSeq4: "#0095b5",
  chartSeq5: "#00b7dd",
  chartSeq6: "#41d8ff",

  // Divergente -- dois polos + cinzento neutro ao meio. Para desvio face a um alvo.
  chartDivWarm3: "#db9400",
  chartDivWarm2: "#b37900",
  chartDivWarm1: "#8d5e00",
  chartDivMid: "#3c3b46",
  chartDivCool1: "#00758e",
  chartDivCool2: "#0095b5",
  chartDivCool3: "#00b7dd",

  // Texto dentro de graficos. --eos-on-surface-faint (28%) mede 2.16:1 e REPROVA
  // WCAG AA como texto; serve so para ornamento. Este mede >=4.5:1.
  chartInk: "rgba(228, 225, 238, 0.56)",

  // ── Chart palette (Elite OS neu-glass, 2026-03) ───────────────────────────
  // Hero metric / destaque do dia — voltline pleno (um por ecra).
  chartVoltline: "#c8ff00",
  // Delta positivo / sucesso semantico.
  chartSuccess: "#7ed957",
  // Delta negativo / alerta semantico.
  chartNegative: "#e24b4a",
  // Serie secundaria (tendencia, linha HRV).
  chartSecondary: "#5b9bd1",
  // Barras/segmentos nao destacados.
  chartMuted: "#262f47",
  // Labels de eixo / dias secundarios.
  chartAxis: "#5b6478",
  // Zonas de treino Z1–Z5 (convencao Garmin/Strava/TrainingPeaks, frio→quente).
  chartZone1: "#5b9bd1",
  chartZone2: "#5dcaa5",
  chartZone3: "#97c459",
  chartZone4: "#ef9f27",
  chartZone5: "#e24b4a",

  // ── Glass surface (floating chrome — nav, FAB, badges) ────────────────────
  glassBg: "rgba(255, 255, 255, 0.07)",
  glassBorder: "rgba(255, 255, 255, 0.13)",

  // ── Zenith depth system (2026-10-08) — glass, glow, atmosphere ────────────
  // Alphas of existing palette hues only; no new hue. See DEPTH_TOKENS in layout.ts.
  glassFill: "rgba(255, 255, 255, 0.055)",
  glassFillStrong: "rgba(255, 255, 255, 0.09)",
  glassStroke: "rgba(255, 255, 255, 0.2)",
  glassStrokeFaint: "rgba(255, 255, 255, 0.04)",
  glassHighlight: "rgba(255, 255, 255, 0.1)",
  glassScrim: "rgba(7, 11, 20, 0.78)",
  glassChrome: "rgba(10, 14, 24, 0.55)",
  shadowDeep: "rgba(0, 0, 0, 0.45)",
  glowVolt: "rgba(200, 255, 0, 0.45)",
  glowIris: "rgba(108, 99, 255, 0.45)",
  glowTelemetry: "rgba(60, 215, 255, 0.4)",
  atmosphereIris: "rgba(108, 99, 255, 0.2)",
  atmosphereTelemetry: "rgba(60, 215, 255, 0.12)",
  atmosphereVolt: "rgba(200, 255, 0, 0.07)",

  // ── Ring hues (Canva 01, owner override of ADR-011 for rings only) ────────
  ringReadiness: "#3dbc62",
  ringRecovery: "#1ec0c8",
  ringSleep: "#9975de",
  ringLoad: "#40addf",

  // ── Text ──────────────────────────────────────────────────────────────────
  onSurface: "#e4e1ee",
  onSurfaceMuted: "#c7c4d8",
  onSurfaceSubtle: "rgba(228, 225, 238, 0.52)",

  // ── Light surfaces (same obsidian-lavender family, lifted for daylight) ───
  // lightFloor = onSurface paper. lightOnSurface = floor. lightOnSurfaceMuted = carbon.
  lightFloor: "#e4e1ee",
  lightSurface: "#f3f1f8",
  lightSurfaceContainer: "#d8d4e6",
  lightOnSurface: "#070b14",
  lightOnSurfaceMuted: "#111827",
} as const;

export type ColorTokens = typeof COLOR_TOKENS;
