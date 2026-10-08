import type { Lang } from "./types";

/**
 * Locale copy sometimes carries engineering status tokens (NOT_VERIFIED, DATA REQUIRED). The
 * honesty stays; the raw enum does not reach the screen. Each language gets a human label.
 */
const LABELS: Record<Lang, { notVerified: string; dataRequired: string }> = {
  pt: { notVerified: "por confirmar", dataRequired: "sem dados" },
  en: { notVerified: "unverified", dataRequired: "no data" },
  es: { notVerified: "sin verificar", dataRequired: "sin datos" },
  fr: { notVerified: "non vérifié", dataRequired: "pas de données" },
  de: { notVerified: "nicht verifiziert", dataRequired: "keine Daten" },
  it: { notVerified: "non verificato", dataRequired: "nessun dato" }
};

const TOKEN = /\b(NOT_VERIFIED|DATA[ _]REQUIRED)\b/g;

function fit(label: string, source: string, offset: number): string {
  const rest = source.replace(TOKEN, "");
  const letters = rest.replace(/[^\p{L}]/gu, "");
  if (letters.length > 0 && letters === letters.toUpperCase()) return label.toUpperCase();
  const before = source.slice(0, offset).trimEnd();
  if (before.length === 0 || /[.!?:·—]$/.test(before)) {
    return label.charAt(0).toUpperCase() + label.slice(1);
  }
  return label;
}

export function humanizeStatusText(text: string, lang: Lang): string {
  if (!text.includes("NOT_VERIFIED") && !/DATA[ _]REQUIRED/.test(text)) return text;
  const labels = LABELS[lang] ?? LABELS.en;
  return text.replace(TOKEN, (match: string, _g: string, offset: number) =>
    fit(match === "NOT_VERIFIED" ? labels.notVerified : labels.dataRequired, text, offset)
  );
}

/** Deep copy of a dictionary with status tokens humanized. Non-string leaves are kept. */
export function humanizeDict<T>(value: T, lang: Lang): T {
  if (typeof value === "string") return humanizeStatusText(value, lang) as T;
  if (Array.isArray(value)) return value.map((v) => humanizeDict(v, lang)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = humanizeDict(v, lang);
    return out as T;
  }
  return value;
}
