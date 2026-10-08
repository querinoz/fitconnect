import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COMPARISON, FAQS, METHODOLOGY, PROGRAMS, TESTIMONIALS } from "@/lib/data";
import { de } from "@/lib/i18n/locales/de";
import { en } from "@/lib/i18n/locales/en";
import { es } from "@/lib/i18n/locales/es";
import { fr } from "@/lib/i18n/locales/fr";
import { it as itLocale } from "@/lib/i18n/locales/it";
import { pt } from "@/lib/i18n/locales/pt";

const here = dirname(fileURLToPath(import.meta.url));
const webRoot = join(here, "../..");

/**
 * Unverified marketplace totals. The 15% / 85% booking split is a billing
 * policy (COACH_TAKE_HOME_RATE) and is intentionally not in this list.
 */
const FORBIDDEN: RegExp[] = [
  /27[\s.,]?000\+/,
  /27[\s.,]?840/,
  /27k\+?/i,
  /600\+/,
  /\b600\s+(exercise|exercises|exercícios|ejercicios|exercices|esercizi|Übungen)/i,
  /184[\s.,]?512/,
  /\+12k\b/i,
  /\+2M\b/i,
  /\+500\s+coaches/i,
  /4\.94/,
  /4,94/,
  /<\s?2\s?h/i,
  /15-min intro/i,
  /15-minute intro/i,
  /15 min intro/i,
  /intro grátis de 15/i,
  /intro gratuita de 15/i,
  /intro gratuite de 15/i,
  /15 min com cada/i,
  /15 min avec chaque/i,
  /15 min con cada/i,
  /15 min con ogni/i,
  /30-60\s?%/,
  /40-60\s?%/,
  /highest take-home/i,
  /read 27,000\+ reviews/i,
  /Plan builder \+ 600\+ exercise library/i,
  /Free 15-min intro with every coach/i,
  /response\s*<\s*2h/i,
  /<\s*2h response/i
];

const SOURCE_FILES = [
  "app/(marketing)/pricing/page.tsx",
  "lib/i18n/pricing-copy.ts",
  "app/(marketing)/trainer/page.tsx",
  "app/(marketing)/trainer/[id]/page.tsx",
  "app/(marketing)/programs/page.tsx",
  "app/(marketing)/programs/[id]/page.tsx",
  "app/(marketing)/onboarding/coach/page.tsx",
  "components/faqs.tsx",
  "components/trainer-card.tsx",
  "components/discover/trainer-profile-preview.tsx",
  "components/trainer/coach-cockpit-preview.tsx",
  "components/marketing/demo-coach-flip.tsx",
  "components/marketing/trust-strip.tsx",
  "components/cta.tsx",
  "components/comparison-table.tsx",
  "components/testimonials.tsx"
];

function collectStrings(value: unknown, path: string, out: { path: string; text: string }[]) {
  if (typeof value === "string") {
    out.push({ path, text: value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectStrings(item, `${path}[${index}]`, out));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      collectStrings(item, `${path}.${key}`, out);
    }
  }
}

function hits(text: string) {
  return FORBIDDEN.filter((pattern) => pattern.test(text)).map((pattern) => pattern.source);
}

describe("marketing false claims", () => {
  it("does not ship the unverified pricing and marketplace counts", () => {
    const strings: { path: string; text: string }[] = [];
    const locales = { de, en, es, fr, it: itLocale, pt };
    for (const [code, dict] of Object.entries(locales)) {
      collectStrings(dict, `locale.${code}`, strings);
    }
    collectStrings(FAQS, "FAQS", strings);
    collectStrings(
      PROGRAMS.map((program) => ({
        tagline: program.tagline,
        description: program.description,
        outcomes: program.outcomes
      })),
      "PROGRAMS",
      strings
    );
    collectStrings(TESTIMONIALS, "TESTIMONIALS", strings);
    collectStrings(METHODOLOGY, "METHODOLOGY", strings);
    collectStrings(COMPARISON, "COMPARISON", strings);

    for (const file of SOURCE_FILES) {
      strings.push({
        path: file,
        text: readFileSync(join(webRoot, file), "utf8")
      });
    }

    const failures = strings.flatMap((entry) => {
      const matched = hits(entry.text);
      return matched.map((pattern) => `${entry.path} matched /${pattern}/`);
    });

    expect(failures).toEqual([]);
  });
});
