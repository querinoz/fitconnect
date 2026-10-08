import type { Lang } from "@/lib/i18n";
import type { ZenithBarLabels } from "./zenith-bottom-bar";

/** Bar v2 labels per language (pt-PT default: Feed, Treino, Mapa, Perfil, Mais; coach: Painel, Plantel, Sessões). */
export const ZENITH_BAR_LABELS: Record<Lang, ZenithBarLabels> = {
  pt: { feed: "Feed", train: "Treino", map: "Mapa", profile: "Perfil", more: "Mais", orb: "Persona: abrir atalhos", orbHint: "Mantém premido para conversar com a Persona", dashboard: "Painel", roster: "Plantel", sessions: "Sessões" },
  en: { feed: "Feed", train: "Training", map: "Map", profile: "Profile", more: "More", orb: "Persona: open shortcuts", orbHint: "Press and hold to chat with Persona", dashboard: "Dashboard", roster: "Roster", sessions: "Sessions" },
  es: { feed: "Feed", train: "Entreno", map: "Mapa", profile: "Perfil", more: "Más", orb: "Persona: abrir atajos", orbHint: "Mantén pulsado para hablar con Persona", dashboard: "Panel", roster: "Plantilla", sessions: "Sesiones" },
  fr: { feed: "Fil", train: "Entraînement", map: "Carte", profile: "Profil", more: "Plus", orb: "Persona : ouvrir les raccourcis", orbHint: "Appui long pour parler à Persona", dashboard: "Tableau", roster: "Effectif", sessions: "Séances" },
  de: { feed: "Feed", train: "Training", map: "Karte", profile: "Profil", more: "Mehr", orb: "Persona: Verknüpfungen öffnen", orbHint: "Gedrückt halten, um mit Persona zu chatten", dashboard: "Übersicht", roster: "Kader", sessions: "Einheiten" },
  it: { feed: "Feed", train: "Allenamento", map: "Mappa", profile: "Profilo", more: "Altro", orb: "Persona: apri scorciatoie", orbHint: "Tieni premuto per parlare con Persona", dashboard: "Pannello", roster: "Rosa", sessions: "Sessioni" }
};

export function zenithBarLabels(lang: Lang): ZenithBarLabels {
  return ZENITH_BAR_LABELS[lang] ?? ZENITH_BAR_LABELS.pt;
}

export type ZenithRadialLabels = {
  title: string;
  orb: string;
  close: string;
  train: string;
  nutrition: string;
  sleep: string;
  settings: string;
  insights: string;
  recovery: string;
};

/** Canva 02 radial shortcuts (pt-PT: Treino, Nutrição, Sono, Definições, Insights, Recuperação). */
export const ZENITH_RADIAL_LABELS: Record<Lang, ZenithRadialLabels> = {
  pt: { title: "Atalhos", orb: "Abrir Persona", close: "Fechar atalhos", train: "Treino", nutrition: "Nutrição", sleep: "Sono", settings: "Definições", insights: "Insights", recovery: "Recuperação" },
  en: { title: "Shortcuts", orb: "Open Persona", close: "Close shortcuts", train: "Training", nutrition: "Nutrition", sleep: "Sleep", settings: "Settings", insights: "Insights", recovery: "Recovery" },
  es: { title: "Atajos", orb: "Abrir Persona", close: "Cerrar atajos", train: "Entreno", nutrition: "Nutrición", sleep: "Sueño", settings: "Ajustes", insights: "Insights", recovery: "Recuperación" },
  fr: { title: "Raccourcis", orb: "Ouvrir Persona", close: "Fermer les raccourcis", train: "Entraînement", nutrition: "Nutrition", sleep: "Sommeil", settings: "Réglages", insights: "Insights", recovery: "Récupération" },
  de: { title: "Verknüpfungen", orb: "Persona öffnen", close: "Verknüpfungen schließen", train: "Training", nutrition: "Ernährung", sleep: "Schlaf", settings: "Einstellungen", insights: "Insights", recovery: "Erholung" },
  it: { title: "Scorciatoie", orb: "Apri Persona", close: "Chiudi scorciatoie", train: "Allenamento", nutrition: "Nutrizione", sleep: "Sonno", settings: "Impostazioni", insights: "Insights", recovery: "Recupero" }
};

export function zenithRadialLabels(lang: Lang): ZenithRadialLabels {
  return ZENITH_RADIAL_LABELS[lang] ?? ZENITH_RADIAL_LABELS.pt;
}
