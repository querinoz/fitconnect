import type { Lang } from "@/lib/i18n";

/** TRAIN screen copy (Canva 01 TRAIN) that the shared `zenith` dictionary does not cover. */
export type TrainCopy = {
  intensity: Record<"restore" | "recover" | "moderate" | "high" | "peak", string>;
  blocks: (n: number) => string;
  adapted: string;
  catalogSession: string;
  blockKind: Record<string, string>;
  noData: string;
  band: Record<"READY" | "PRIMED" | "CAUTION" | "RECOVER" | "RESTORE", string>;
  notConnected: string;
  dayLetters: [string, string, string, string, string, string, string];
  weekSource: string;
  lookingForSpots: string;
  spotsUnavailable: string;
  noSpots: (sport: string) => string;
};

const en: TrainCopy = {
  intensity: { restore: "Restore", recover: "Recover", moderate: "Moderate", high: "Quality", peak: "Peak" },
  blocks: (n) => (n === 1 ? "1 block" : `${n} blocks`),
  adapted: "Adapted",
  catalogSession: "Catalog session",
  blockKind: { WARMUP: "Warm-up", MAIN: "Main", COOLDOWN: "Cool-down", REST: "Rest", INSTRUCTION: "Technique" },
  noData: "No data",
  band: { READY: "Ready", PRIMED: "Good to go", CAUTION: "Caution", RECOVER: "Recover", RESTORE: "Restore" },
  notConnected: "Not connected",
  dayLetters: ["M", "T", "W", "T", "F", "S", "S"],
  weekSource: "Completed sessions on this device",
  lookingForSpots: "Looking for spots…",
  spotsUnavailable: "Spot data unavailable right now.",
  noSpots: (s) => `No ${s.toLowerCase()} spots mapped yet.`
};

export const TRAIN_COPY: Record<Lang, TrainCopy> = {
  en,
  pt: {
    intensity: { restore: "Restaurar", recover: "Recuperar", moderate: "Moderado", high: "Qualidade", peak: "Pico" },
    blocks: (n) => (n === 1 ? "1 bloco" : `${n} blocos`),
    adapted: "Adaptado",
    catalogSession: "Sessão do catálogo",
    blockKind: { WARMUP: "Aquecimento", MAIN: "Principal", COOLDOWN: "Retorno à calma", REST: "Descanso", INSTRUCTION: "Técnica" },
    noData: "Sem dados",
    band: { READY: "Pronto", PRIMED: "Em forma", CAUTION: "Atenção", RECOVER: "Recuperar", RESTORE: "Restaurar" },
    notConnected: "Sem ligação",
    dayLetters: ["S", "T", "Q", "Q", "S", "S", "D"],
    weekSource: "Sessões concluídas neste dispositivo",
    lookingForSpots: "A procurar spots…",
    spotsUnavailable: "Dados de spots indisponíveis de momento.",
    noSpots: (s) => `Ainda não há spots de ${s.toLowerCase()} no mapa.`
  },
  es: {
    intensity: { restore: "Restaurar", recover: "Recuperar", moderate: "Moderado", high: "Calidad", peak: "Pico" },
    blocks: (n) => (n === 1 ? "1 bloque" : `${n} bloques`),
    adapted: "Adaptado",
    catalogSession: "Sesión del catálogo",
    blockKind: { WARMUP: "Calentamiento", MAIN: "Principal", COOLDOWN: "Vuelta a la calma", REST: "Descanso", INSTRUCTION: "Técnica" },
    noData: "Sin datos",
    band: { READY: "Listo", PRIMED: "En forma", CAUTION: "Precaución", RECOVER: "Recuperar", RESTORE: "Restaurar" },
    notConnected: "Sin conexión",
    dayLetters: ["L", "M", "X", "J", "V", "S", "D"],
    weekSource: "Sesiones completadas en este dispositivo",
    lookingForSpots: "Buscando spots…",
    spotsUnavailable: "Datos de spots no disponibles ahora.",
    noSpots: (s) => `Aún no hay spots de ${s.toLowerCase()} en el mapa.`
  },
  fr: {
    intensity: { restore: "Régénérer", recover: "Récupérer", moderate: "Modéré", high: "Qualité", peak: "Pic" },
    blocks: (n) => (n === 1 ? "1 bloc" : `${n} blocs`),
    adapted: "Adaptée",
    catalogSession: "Séance du catalogue",
    blockKind: { WARMUP: "Échauffement", MAIN: "Principal", COOLDOWN: "Retour au calme", REST: "Repos", INSTRUCTION: "Technique" },
    noData: "Aucune donnée",
    band: { READY: "Prêt", PRIMED: "En forme", CAUTION: "Prudence", RECOVER: "Récupérer", RESTORE: "Régénérer" },
    notConnected: "Non connecté",
    dayLetters: ["L", "M", "M", "J", "V", "S", "D"],
    weekSource: "Séances terminées sur cet appareil",
    lookingForSpots: "Recherche de spots…",
    spotsUnavailable: "Données des spots indisponibles pour le moment.",
    noSpots: (s) => `Aucun spot de ${s.toLowerCase()} cartographié pour l’instant.`
  },
  de: {
    intensity: { restore: "Regeneration", recover: "Erholung", moderate: "Moderat", high: "Qualität", peak: "Spitze" },
    blocks: (n) => (n === 1 ? "1 Block" : `${n} Blöcke`),
    adapted: "Angepasst",
    catalogSession: "Katalog-Einheit",
    blockKind: { WARMUP: "Aufwärmen", MAIN: "Hauptteil", COOLDOWN: "Cool-down", REST: "Pause", INSTRUCTION: "Technik" },
    noData: "Keine Daten",
    band: { READY: "Bereit", PRIMED: "Startklar", CAUTION: "Vorsicht", RECOVER: "Erholung", RESTORE: "Regeneration" },
    notConnected: "Nicht verbunden",
    dayLetters: ["M", "D", "M", "D", "F", "S", "S"],
    weekSource: "Abgeschlossene Einheiten auf diesem Gerät",
    lookingForSpots: "Suche Spots…",
    spotsUnavailable: "Spot-Daten derzeit nicht verfügbar.",
    noSpots: (s) => `Noch keine ${s}-Spots kartiert.`
  },
  it: {
    intensity: { restore: "Rigenerare", recover: "Recupero", moderate: "Moderato", high: "Qualità", peak: "Picco" },
    blocks: (n) => (n === 1 ? "1 blocco" : `${n} blocchi`),
    adapted: "Adattata",
    catalogSession: "Sessione dal catalogo",
    blockKind: { WARMUP: "Riscaldamento", MAIN: "Principale", COOLDOWN: "Defaticamento", REST: "Riposo", INSTRUCTION: "Tecnica" },
    noData: "Nessun dato",
    band: { READY: "Pronto", PRIMED: "In forma", CAUTION: "Attenzione", RECOVER: "Recupero", RESTORE: "Rigenerare" },
    notConnected: "Non collegato",
    dayLetters: ["L", "M", "M", "G", "V", "S", "D"],
    weekSource: "Sessioni completate su questo dispositivo",
    lookingForSpots: "Ricerca spot…",
    spotsUnavailable: "Dati degli spot non disponibili al momento.",
    noSpots: (s) => `Nessuno spot di ${s.toLowerCase()} sulla mappa per ora.`
  }
};

export function trainCopy(lang: Lang): TrainCopy {
  return TRAIN_COPY[lang] ?? TRAIN_COPY.pt;
}
