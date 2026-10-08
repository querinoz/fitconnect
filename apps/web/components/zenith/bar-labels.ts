import type { Lang } from "@/lib/i18n";
import type { ZenithBarLabels } from "./zenith-bottom-bar";

/** Canva 02 bar labels per language (pt-PT default: Feed, Treino, Perfil, Mais; coach: Painel, Plantel). */
export const ZENITH_BAR_LABELS: Record<Lang, ZenithBarLabels> = {
  pt: { feed: "Feed", train: "Treino", profile: "Perfil", more: "Mais", orb: "Abrir Persona", orbHint: "Mantém premido para abrir os atalhos", dashboard: "Painel", roster: "Plantel" },
  en: { feed: "Feed", train: "Training", profile: "Profile", more: "More", orb: "Open Persona", orbHint: "Press and hold to open shortcuts", dashboard: "Dashboard", roster: "Roster" },
  es: { feed: "Feed", train: "Entreno", profile: "Perfil", more: "Más", orb: "Abrir Persona", orbHint: "Mantén pulsado para abrir los atajos", dashboard: "Panel", roster: "Plantilla" },
  fr: { feed: "Fil", train: "Entraînement", profile: "Profil", more: "Plus", orb: "Ouvrir Persona", orbHint: "Appui long pour ouvrir les raccourcis", dashboard: "Tableau", roster: "Effectif" },
  de: { feed: "Feed", train: "Training", profile: "Profil", more: "Mehr", orb: "Persona öffnen", orbHint: "Gedrückt halten für Verknüpfungen", dashboard: "Übersicht", roster: "Kader" },
  it: { feed: "Feed", train: "Allenamento", profile: "Profilo", more: "Altro", orb: "Apri Persona", orbHint: "Tieni premuto per aprire le scorciatoie", dashboard: "Pannello", roster: "Rosa" }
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
