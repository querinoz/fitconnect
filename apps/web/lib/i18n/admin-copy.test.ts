import { describe, expect, it } from "vitest";
import { ADMIN_COPY, adminStatus, fill, funnelLabel } from "./admin-copy";
import type { AdminCopy } from "./admin-copy";

const LANGS = ["pt", "en", "es", "fr", "de", "it"] as const;
const keys = Object.keys(ADMIN_COPY.en) as (keyof AdminCopy)[];
/** Words that are legitimately identical to English in a given language. */
const SAME_AS_EN: Record<string, (keyof AdminCopy)[]> = { pt: [], es: ["colPlan"] };

describe("admin copy", () => {
  it("every language defines every key with non-empty text", () => {
    for (const lang of LANGS) {
      expect(Object.keys(ADMIN_COPY[lang]).sort()).toEqual([...keys].sort());
      for (const key of keys) expect(ADMIN_COPY[lang][key].trim().length, `${lang}.${key}`).toBeGreaterThan(0);
    }
  });

  it("pt and es are actually translated (fails on copy left in English)", () => {
    for (const lang of ["pt", "es"] as const) {
      const same = keys.filter((k) => ADMIN_COPY[lang][k] === ADMIN_COPY.en[k] && !SAME_AS_EN[lang].includes(k));
      expect(same, lang).toEqual([]);
    }
  });

  it("keeps the placeholders of the English template", () => {
    for (const lang of LANGS) {
      for (const key of keys) {
        const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
        expect(ph(ADMIN_COPY[lang][key]), `${lang}.${key}`).toEqual(ph(ADMIN_COPY.en[key]));
      }
    }
  });

  it("maps raw statuses and funnel labels to localized text, never raw codes", () => {
    const pt = ADMIN_COPY.pt;
    for (const s of ["approved", "rejected", "under_review", "pending", "past_due", "refunded"]) {
      expect(adminStatus(pt, s)).not.toMatch(/_/);
      expect(adminStatus(pt, s)).not.toBe(s);
    }
    expect(funnelLabel(pt, "Signup")).not.toBe("Signup");
    expect(fill("{n} de {p}", { n: 2, p: 5 })).toBe("2 de 5");
  });
});