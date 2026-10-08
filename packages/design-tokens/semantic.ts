/**
 * Semantic + chart colour roles — references COLOR_TOKENS keys (not new hues).
 * Kotlin generator resolves these to the same ARGB as the referenced colour.
 */
export const SEMANTIC_TOKENS = {
  success: "performance",
  warning: "recovery",
  danger: "alert",
  info: "telemetry",
  focus: "iris",
  cta: "voltline",
  trust: "connect",
} as const;

/**
 * Papeis de grafico -> token de cor.
 *
 * Os papeis que aparecem como SERIE num grafico apontam para chartSeries*, nao para
 * as hues canonicas a brilho pleno: essas reprovam a banda de lightness do modo
 * escuro e, no caso de connect vs telemetry, sao indistinguiveis para visao normal.
 *
 * heartRate mantem `alert` de proposito -- e leitura de ESTADO (zona), nao uma serie
 * entre outras, e a convencao de dominio e vermelha. Nunca o uses ao lado de outra
 * serie no mesmo grafico.
 */
export const CHART_TOKENS = {
  hrv: "chartSeries1",
  heartRate: "alert",
  readiness: "chartSeries2",
  sleep: "chartSeries3",
  recovery: "chartSeries4",
  performance: "performance",
  trainingLoad: "chartSeries1",
  weight: "chartSeries3",
  hydration: "chartSeries1",
  /** Hero metric / destaque do grafico (voltline pleno). */
  voltline: "chartVoltline",
  /** Delta positivo / sucesso. */
  success: "chartSuccess",
  /** Delta negativo / alerta. */
  negative: "chartNegative",
  /** Serie secundaria (tendencia, HRV). */
  secondary: "chartSecondary",
  /** Barras/segmentos nao destacados. */
  muted: "chartMuted",
  /** Labels de eixo / dias secundarios. */
  axis: "chartAxis",
  zone1: "chartZone1",
  zone2: "chartZone2",
  zone3: "chartZone3",
  zone4: "chartZone4",
  zone5: "chartZone5",
} as const;

/** Ordem FIXA de atribuicao de series. Nunca ciclar; a 5a serie vira "Outros". */
export const CHART_SERIES_ORDER = [
  "chartSeries1",
  "chartSeries2",
  "chartSeries3",
  "chartSeries4",
] as const;

/**
 * Ring roles (Ascend "At a glance", TRAIN readiness, Persona home). Canva 01 colours at full neon.
 *
 * OWNER OVERRIDE of ADR-011 for rings (Eduardo, 2026-10-08, decisions 2 and 3): rings use the Canva
 * hues at full intensity. ADR-011 still governs multi-series charts (CHART_TOKENS above stays
 * desaturated). Colour is never the only signal: every ring always shows its label and value.
 */
export const RING_TOKENS = {
  readiness: "ringReadiness",
  recovery: "ringRecovery",
  sleep: "ringSleep",
  load: "ringLoad",
  calories: "voltline",
  track: "instrumentTrack",
} as const;

export const GRADIENT_TOKENS = {
  floorFade: ["floor", "surface"],
  voltGlow: ["voltlineDim", "floor"],
  glass: ["surfaceContainer", "elevated"],
} as const;
