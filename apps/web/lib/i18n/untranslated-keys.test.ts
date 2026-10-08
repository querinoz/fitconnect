import { describe, expect, it } from "vitest";
import { en } from "./locales/en";
import { pt } from "./locales/pt";
import { es } from "./locales/es";
import { fr } from "./locales/fr";
import { de } from "./locales/de";
import { it as itLocale } from "./locales/it";
import type { Lang } from "./types";
import { ENGINE_INTENSITY, ENGINE_PATTERNS, localizeEngineText } from "./engine-text";
import { FEED_COPY } from "@/components/community/feed-copy";
import { TRAIN_COPY } from "@/components/train/train-copy";
import { ASCEND_COPY } from "@/components/dashboard/ascend/ascend-copy";

/**
 * Untranslated-key guard for the Canva Phase 1 surfaces (Feed, TRAIN, Ascend, engine text).
 * A non-English value identical to English fails unless the word is genuinely the same in
 * that language (brand names, loanwords, units) and listed in SAME_IN_ALL below.
 */
const NON_EN: Exclude<Lang, "en">[] = ["pt", "es", "fr", "de", "it"];

const SAME_IN_ALL = new Set([
  "Ascend", "Feed", "Insights", "Check-in", "Stories", "SpO₂", "HIIT", "CrossFit", "Surf", "Padel",
  "Hyrox", "MMA", "Snowboard", "Gravel", "Pilates", "Yoga", "Powerlifting", "Trail running",
  "Record", "Question", "Moderato", "Pro", "Master", "Running", "Technique", "Principal", "Force",
  "Boxe", "Cool-down", "Nutrition", "Ciclismo", "Escalada", "Mobilité", "Sport", "Fitness", "kcal",
  "Persona", "Ok", "OK", "Coach", "Coaches", "Spots", "Spot", "Restaurar", "Recuperar", "Qualità",
  "Pronto", "Calidad", "Moderado", "Pico", "Pic", "Volume"
]);

/** Words that are correct as-is in one specific language. */
const SAME_IN: Partial<Record<Lang, Set<string>>> = {
  pt: new Set(["Social"]),
  es: new Set(["Social"]),
  fr: new Set(["Notifications", "Discipline", "Intelligence", "Social", "Performance", "Records", "Sports"]),
  de: new Set(["Community", "Protein", "HRV"]),
  it: new Set(["Community", "HRV", "Social", "Record", "Sport"])
};

/** Loanwords used across languages ("12 kudos"). */
const SAME_PATTERN = [/kudos?\b/];

function flatten(value: unknown, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  if (typeof value === "string") out[prefix] = value;
  else if (typeof value === "function") {
    const fn = value as (...args: unknown[]) => unknown;
    for (const args of [[3], ["Running"], ["💪", 3]] as unknown[][]) {
      try {
        const sample = fn(...args);
        if (typeof sample === "string") {
          out[prefix] = sample;
          break;
        }
      } catch {
        /* try the next argument shape */
      }
    }
  } else if (Array.isArray(value)) value.forEach((v, i) => Object.assign(out, flatten(v, `${prefix}[${i}]`)));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) Object.assign(out, flatten(v, prefix ? `${prefix}.${k}` : k));
  return out;
}

function untranslated(table: Record<Lang, unknown>, name: string): string[] {
  const base = flatten(table.en);
  const problems: string[] = [];
  for (const lang of NON_EN) {
    const local = flatten(table[lang]);
    for (const [key, enValue] of Object.entries(base)) {
      const v = local[key];
      if (v === undefined) problems.push(`${name}.${lang}.${key}: missing`);
      else if (v === enValue && enValue.length > 2 && !SAME_IN_ALL.has(enValue) && !SAME_IN[lang]?.has(enValue) && !SAME_PATTERN.some((re) => re.test(enValue)) && !/^[\d\s·/%~≤…—-]*$/.test(enValue))
        problems.push(`${name}.${lang}.${key}: still English ("${enValue}")`);
    }
  }
  return problems;
}

describe("untranslated keys (Canva Phase 1 surfaces)", () => {
  it("Feed, TRAIN and Ascend copy tables are translated in every language", () => {
    const problems = [
      ...untranslated(FEED_COPY as Record<Lang, unknown>, "feed"),
      ...untranslated(TRAIN_COPY as Record<Lang, unknown>, "train"),
      ...untranslated(ASCEND_COPY as Record<Lang, unknown>, "ascend"),
      ...untranslated(ENGINE_INTENSITY as Record<Lang, unknown>, "intensity")
    ];
    expect(problems).toEqual([]);
  });

  it("the zenith dictionary group has no English left in any locale", () => {
    const zen = (d: unknown) => (d as { zenith?: Record<string, unknown> }).zenith ?? {};
    const problems = untranslated(
      { en: zen(en), pt: zen(pt), es: zen(es), fr: zen(fr), de: zen(de), it: zen(itLocale) },
      "zenith"
    );
    expect(problems).toEqual([]);
  });

  it("every engine sentence is translated, and none is left in English", () => {
    const samples = [
      "No reliable recovery signal. Showing a catalog session — not an adapted prescription.",
      "No reliable recovery signal. Showing a catalog combat session — not an adapted fight camp.",
      "No reliable recovery signal. Showing the default strength session — not an adapted prescription.",
      "Session intensity aligned to readiness band PRIMED from oura.",
      "Readiness band CAUTION available, but no exact intensity match — using closest catalog session.",
      "Duration capped to available time (~30 min).",
      "Your last session on this device was the same plan — pick another card if you want variety."
    ];
    expect(samples.length).toBe(ENGINE_PATTERNS.length);
    for (const lang of NON_EN) {
      for (const s of samples) {
        const out = localizeEngineText(s, lang);
        expect(out, `${lang}: ${s}`).not.toBe(s);
        expect(out, `${lang}: ${s}`).not.toMatch(/No reliable|Showing|available time|readiness band|last session/);
      }
    }
    expect(localizeEngineText(samples[0]!, "en")).toBe(samples[0]);
  });

  it("translates combined engine output sentence by sentence and passes unknown text through", () => {
    const why =
      "No reliable recovery signal. Showing a catalog session — not an adapted prescription. Duration capped to available time (~30 min).";
    expect(localizeEngineText(why, "pt")).toBe(
      "Sem sinal de recuperação fiável. A mostrar uma sessão do catálogo — não é uma prescrição adaptada. Duração limitada ao tempo disponível (~30 min)."
    );
    expect(localizeEngineText("Coach note: keep it easy.", "pt")).toBe("Coach note: keep it easy.");
  });
});
