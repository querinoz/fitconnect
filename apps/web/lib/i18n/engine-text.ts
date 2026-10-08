import type { Lang } from "./types";
import { dict } from "./index";

/**
 * Display-layer translation for the strings the training engine returns in English
 * (adaptation-engine `why`, train/recommend `reason`, planned intensity, sport labels).
 * The engine keeps English as its canonical audit text; surfaces localize here.
 * Unknown sentences pass through unchanged, so nothing is invented or dropped.
 */

export type EngineIntensity = "restore" | "recover" | "moderate" | "high" | "peak";

export const ENGINE_INTENSITY: Record<Lang, Record<EngineIntensity, string>> = {
  en: { restore: "Restore", recover: "Recover", moderate: "Moderate", high: "Quality", peak: "Peak" },
  pt: { restore: "Restaurar", recover: "Recuperar", moderate: "Moderado", high: "Qualidade", peak: "Pico" },
  es: { restore: "Restaurar", recover: "Recuperar", moderate: "Moderado", high: "Calidad", peak: "Pico" },
  fr: { restore: "Régénérer", recover: "Récupérer", moderate: "Modéré", high: "Qualité", peak: "Pic" },
  de: { restore: "Regeneration", recover: "Erholung", moderate: "Moderat", high: "Qualität", peak: "Spitze" },
  it: { restore: "Rigenerare", recover: "Recupero", moderate: "Moderato", high: "Qualità", peak: "Picco" }
};

export function engineIntensityLabel(intensity: string, lang: Lang): string | null {
  return (ENGINE_INTENSITY[lang] ?? ENGINE_INTENSITY.en)[intensity as EngineIntensity] ?? null;
}

/** Fallback sport names for registry ids, used when the lazily loaded locale is not in yet. */
const SPORT_FALLBACK: Partial<Record<Lang, Record<string, string>>> = {
  es: { GENERAL_FITNESS: "Fitness general", STRENGTH: "Fuerza", RUNNING: "Running", CYCLING: "Ciclismo", SWIMMING: "Natación", MOBILITY: "Movilidad", MARTIAL_ARTS: "Artes marciales", BOXING: "Boxeo" },
  fr: { GENERAL_FITNESS: "Fitness général", STRENGTH: "Force", RUNNING: "Course à pied", CYCLING: "Cyclisme", SWIMMING: "Natation", MOBILITY: "Mobilité", MARTIAL_ARTS: "Arts martiaux", BOXING: "Boxe" },
  de: { GENERAL_FITNESS: "Allgemeine Fitness", STRENGTH: "Kraft", RUNNING: "Laufen", CYCLING: "Radfahren", SWIMMING: "Schwimmen", MOBILITY: "Mobilität", MARTIAL_ARTS: "Kampfsport", BOXING: "Boxen" },
  it: { GENERAL_FITNESS: "Fitness generale", STRENGTH: "Forza", RUNNING: "Corsa", CYCLING: "Ciclismo", SWIMMING: "Nuoto", MOBILITY: "Mobilità", MARTIAL_ARTS: "Arti marziali", BOXING: "Boxe" }
};

/** Localized name for a sport-registry id; null when no translation exists. */
export function engineSportLabel(sportId: string, lang: Lang): string | null {
  if (lang === "en") return null;
  const fromFallback = SPORT_FALLBACK[lang]?.[sportId];
  const fromDict = (dict[lang]?.spotSport as Record<string, string> | undefined)?.[sportId];
  const enName = (dict.en?.spotSport as Record<string, string> | undefined)?.[sportId];
  // dict[es|fr|de|it] is English until loadLocale() resolves; prefer the fallback then.
  if (fromDict && (fromDict !== enName || !fromFallback)) return fromDict;
  return fromFallback ?? fromDict ?? null;
}

type Pattern = { re: RegExp; tr: Record<Exclude<Lang, "en">, (m: RegExpExecArray) => string> };

const BAND: Record<Exclude<Lang, "en">, Record<string, string>> = {
  pt: { READY: "Pronto", PRIMED: "Em forma", CAUTION: "Atenção", RECOVER: "Recuperar", RESTORE: "Restaurar" },
  es: { READY: "Listo", PRIMED: "En forma", CAUTION: "Precaución", RECOVER: "Recuperar", RESTORE: "Restaurar" },
  fr: { READY: "Prêt", PRIMED: "En forme", CAUTION: "Prudence", RECOVER: "Récupérer", RESTORE: "Régénérer" },
  de: { READY: "Bereit", PRIMED: "Startklar", CAUTION: "Vorsicht", RECOVER: "Erholung", RESTORE: "Regeneration" },
  it: { READY: "Pronto", PRIMED: "In forma", CAUTION: "Attenzione", RECOVER: "Recupero", RESTORE: "Rigenerare" }
};
const band = (lang: Exclude<Lang, "en">, b: string) => BAND[lang][b] ?? b;

/** Every sentence the engine can emit (adaptation-engine.ts, train/recommend.ts). */
export const ENGINE_PATTERNS: Pattern[] = [
  {
    re: /^No reliable recovery signal\. Showing a catalog session — not an adapted prescription\.$/,
    tr: {
      pt: () => "Sem sinal de recuperação fiável. A mostrar uma sessão do catálogo — não é uma prescrição adaptada.",
      es: () => "Sin señal de recuperación fiable. Se muestra una sesión del catálogo, no una prescripción adaptada.",
      fr: () => "Aucun signal de récupération fiable. Séance du catalogue affichée — pas une prescription adaptée.",
      de: () => "Kein verlässliches Erholungssignal. Es wird eine Katalog-Einheit gezeigt – keine angepasste Verordnung.",
      it: () => "Nessun segnale di recupero affidabile. Viene mostrata una sessione del catalogo, non una prescrizione adattata."
    }
  },
  {
    re: /^No reliable recovery signal\. Showing a catalog combat session — not an adapted fight camp\.$/,
    tr: {
      pt: () => "Sem sinal de recuperação fiável. A mostrar uma sessão de combate do catálogo — não é um fight camp adaptado.",
      es: () => "Sin señal de recuperación fiable. Se muestra una sesión de combate del catálogo, no un fight camp adaptado.",
      fr: () => "Aucun signal de récupération fiable. Séance de combat du catalogue affichée — pas un camp adapté.",
      de: () => "Kein verlässliches Erholungssignal. Es wird eine Kampf-Einheit aus dem Katalog gezeigt – kein angepasstes Fight Camp.",
      it: () => "Nessun segnale di recupero affidabile. Viene mostrata una sessione di combattimento del catalogo, non un fight camp adattato."
    }
  },
  {
    re: /^No reliable recovery signal\. Showing the default strength session — not an adapted prescription\.$/,
    tr: {
      pt: () => "Sem sinal de recuperação fiável. A mostrar a sessão de força predefinida — não é uma prescrição adaptada.",
      es: () => "Sin señal de recuperación fiable. Se muestra la sesión de fuerza predeterminada, no una prescripción adaptada.",
      fr: () => "Aucun signal de récupération fiable. Séance de force par défaut affichée — pas une prescription adaptée.",
      de: () => "Kein verlässliches Erholungssignal. Es wird die Standard-Krafteinheit gezeigt – keine angepasste Verordnung.",
      it: () => "Nessun segnale di recupero affidabile. Viene mostrata la sessione di forza predefinita, non una prescrizione adattata."
    }
  },
  {
    re: /^Session intensity aligned to readiness band ([A-Z]+) from (.+)\.$/,
    tr: {
      pt: (m) => `Intensidade da sessão alinhada com a prontidão «${band("pt", m[1]!)}» (${m[2]}).`,
      es: (m) => `Intensidad de la sesión alineada con la preparación «${band("es", m[1]!)}» (${m[2]}).`,
      fr: (m) => `Intensité de la séance alignée sur la forme « ${band("fr", m[1]!)} » (${m[2]}).`,
      de: (m) => `Intensität der Einheit an die Bereitschaft „${band("de", m[1]!)}“ angepasst (${m[2]}).`,
      it: (m) => `Intensità della sessione allineata alla prontezza «${band("it", m[1]!)}» (${m[2]}).`
    }
  },
  {
    re: /^Readiness band ([A-Z]+) available, but no exact intensity match — using closest catalog session\.$/,
    tr: {
      pt: (m) => `Prontidão «${band("pt", m[1]!)}» disponível, mas sem intensidade exata — a usar a sessão do catálogo mais próxima.`,
      es: (m) => `Preparación «${band("es", m[1]!)}» disponible, pero sin intensidad exacta: se usa la sesión del catálogo más cercana.`,
      fr: (m) => `Forme « ${band("fr", m[1]!)} » disponible, mais pas d’intensité exacte — séance du catalogue la plus proche.`,
      de: (m) => `Bereitschaft „${band("de", m[1]!)}“ verfügbar, aber keine exakte Intensität – nächstliegende Katalog-Einheit.`,
      it: (m) => `Prontezza «${band("it", m[1]!)}» disponibile, ma senza intensità esatta: si usa la sessione del catalogo più vicina.`
    }
  },
  {
    re: /^Duration capped to available time \(~(\d+) min\)\.$/,
    tr: {
      pt: (m) => `Duração limitada ao tempo disponível (~${m[1]} min).`,
      es: (m) => `Duración limitada al tiempo disponible (~${m[1]} min).`,
      fr: (m) => `Durée limitée au temps disponible (~${m[1]} min).`,
      de: (m) => `Dauer auf die verfügbare Zeit begrenzt (~${m[1]} Min.).`,
      it: (m) => `Durata limitata al tempo disponibile (~${m[1]} min).`
    }
  },
  {
    re: /^Your last session on this device was the same plan — pick another card if you want variety\.$/,
    tr: {
      pt: () => "A tua última sessão neste dispositivo foi o mesmo plano — escolhe outro cartão se quiseres variar.",
      es: () => "Tu última sesión en este dispositivo fue el mismo plan: elige otra tarjeta si quieres variar.",
      fr: () => "Ta dernière séance sur cet appareil était le même plan — choisis une autre carte pour varier.",
      de: () => "Deine letzte Einheit auf diesem Gerät war derselbe Plan – wähle eine andere Karte für Abwechslung.",
      it: () => "La tua ultima sessione su questo dispositivo era lo stesso piano: scegli un’altra scheda per variare."
    }
  }
];

/** Split on sentence ends that the engine uses, keeping the punctuation. */
function sentences(text: string): string[] {
  return text.match(/[^.]+?(?:\([^)]*\))?[^.]*\.(?=\s|$)|[^.]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
}

export function localizeEngineText(text: string, lang: Lang): string {
  if (!text || lang === "en") return text;
  const parts = sentences(text);
  // Re-join sentences that only make sense together (e.g. "No reliable … signal." + "Showing …").
  const out: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const pair = i + 1 < parts.length ? `${parts[i]} ${parts[i + 1]}` : null;
    const pairHit = pair ? ENGINE_PATTERNS.find((p) => p.re.test(pair)) : undefined;
    if (pair && pairHit) {
      out.push(pairHit.tr[lang](pairHit.re.exec(pair)!));
      i++;
      continue;
    }
    const hit = ENGINE_PATTERNS.find((p) => p.re.test(parts[i]!));
    out.push(hit ? hit.tr[lang](hit.re.exec(parts[i]!)!) : parts[i]!);
  }
  return out.join(" ");
}
