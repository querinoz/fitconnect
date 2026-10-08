import type { Lang } from "@/lib/i18n";
import type { ZenithBarLabels } from "./zenith-bottom-bar";

/** Canva 02 bar labels per language (pt-PT default: Feed, Treino, Perfil, Mais; coach: Painel, Plantel). */
export const ZENITH_BAR_LABELS: Record<Lang, ZenithBarLabels> = {
  pt: { feed: "Feed", train: "Treino", profile: "Perfil", more: "Mais", orb: "Abrir Persona", dashboard: "Painel", roster: "Plantel" },
  en: { feed: "Feed", train: "Training", profile: "Profile", more: "More", orb: "Open Persona", dashboard: "Dashboard", roster: "Roster" },
  es: { feed: "Feed", train: "Entreno", profile: "Perfil", more: "Más", orb: "Abrir Persona", dashboard: "Panel", roster: "Plantilla" },
  fr: { feed: "Fil", train: "Entraînement", profile: "Profil", more: "Plus", orb: "Ouvrir Persona", dashboard: "Tableau", roster: "Effectif" },
  de: { feed: "Feed", train: "Training", profile: "Profil", more: "Mehr", orb: "Persona öffnen", dashboard: "Übersicht", roster: "Kader" },
  it: { feed: "Feed", train: "Allenamento", profile: "Profilo", more: "Altro", orb: "Apri Persona", dashboard: "Pannello", roster: "Rosa" }
};

export function zenithBarLabels(lang: Lang): ZenithBarLabels {
  return ZENITH_BAR_LABELS[lang] ?? ZENITH_BAR_LABELS.pt;
}
