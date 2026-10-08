import type { Lang } from "@/lib/i18n";

/** Canva 01 ASCEND strings not covered by the shared `zenith` dictionary. */
export type AscendCopy = {
  openInsights: string;
  notConnected: string;
  noData: string;
  unavailable: string;
  progressionUnavailable: string;
  devicesUnavailable: string;
  confidence: (level: string) => string;
};

const LEVEL: Record<Lang, Record<string, string>> = {
  en: { low: "low", medium: "medium", high: "high" },
  pt: { low: "baixa", medium: "média", high: "alta" },
  es: { low: "baja", medium: "media", high: "alta" },
  fr: { low: "faible", medium: "moyenne", high: "élevée" },
  de: { low: "niedrig", medium: "mittel", high: "hoch" },
  it: { low: "bassa", medium: "media", high: "alta" }
};
const lvl = (lang: Lang, l: string) => LEVEL[lang][l.toLowerCase()] ?? l;

export const ASCEND_COPY: Record<Lang, AscendCopy> = {
  en: {
    openInsights: "Open insights",
    notConnected: "Not connected",
    noData: "No data",
    unavailable: "Unavailable",
    progressionUnavailable: "Progression is unavailable right now.",
    devicesUnavailable: "Device status unavailable.",
    confidence: (l) => `Confidence · ${lvl("en", l)}`
  },
  pt: {
    openInsights: "Abrir insights",
    notConnected: "Sem ligação",
    noData: "Sem dados",
    unavailable: "Indisponível",
    progressionUnavailable: "A progressão está indisponível de momento.",
    devicesUnavailable: "Estado dos dispositivos indisponível.",
    confidence: (l) => `Confiança · ${lvl("pt", l)}`
  },
  es: {
    openInsights: "Abrir insights",
    notConnected: "Sin conexión",
    noData: "Sin datos",
    unavailable: "No disponible",
    progressionUnavailable: "La progresión no está disponible ahora.",
    devicesUnavailable: "Estado de los dispositivos no disponible.",
    confidence: (l) => `Confianza · ${lvl("es", l)}`
  },
  fr: {
    openInsights: "Ouvrir les insights",
    notConnected: "Non connecté",
    noData: "Aucune donnée",
    unavailable: "Indisponible",
    progressionUnavailable: "La progression est indisponible pour le moment.",
    devicesUnavailable: "État des appareils indisponible.",
    confidence: (l) => `Confiance · ${lvl("fr", l)}`
  },
  de: {
    openInsights: "Insights öffnen",
    notConnected: "Nicht verbunden",
    noData: "Keine Daten",
    unavailable: "Nicht verfügbar",
    progressionUnavailable: "Fortschritt derzeit nicht verfügbar.",
    devicesUnavailable: "Gerätestatus nicht verfügbar.",
    confidence: (l) => `Konfidenz · ${lvl("de", l)}`
  },
  it: {
    openInsights: "Apri insights",
    notConnected: "Non collegato",
    noData: "Nessun dato",
    unavailable: "Non disponibile",
    progressionUnavailable: "La progressione non è disponibile al momento.",
    devicesUnavailable: "Stato dei dispositivi non disponibile.",
    confidence: (l) => `Affidabilità · ${lvl("it", l)}`
  }
};

export function ascendCopy(lang: Lang): AscendCopy {
  return ASCEND_COPY[lang] ?? ASCEND_COPY.pt;
}
