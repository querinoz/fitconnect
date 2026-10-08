import { describe, expect, it } from "vitest";
import { SYSTEM_PAGES_COPY, systemPagesCopy } from "./system-pages-copy";

describe("system pages copy (404 / error)", () => {
  const langs = ["pt", "en", "es", "fr", "de", "it"] as const;

  it("has every key filled for all six languages", () => {
    const keys = Object.keys(SYSTEM_PAGES_COPY.en);
    for (const lang of langs) {
      const copy = SYSTEM_PAGES_COPY[lang];
      expect(Object.keys(copy).sort()).toEqual([...keys].sort());
      for (const key of keys) expect(copy[key as keyof typeof copy].trim().length).toBeGreaterThan(0);
    }
  });

  it("is translated, not English, in pt-PT and es", () => {
    expect(systemPagesCopy("pt").notFoundTitle).toBe("Página não encontrada");
    expect(systemPagesCopy("es").notFoundTitle).toBe("Página no encontrada");
    for (const lang of ["pt", "es"] as const) {
      const copy = systemPagesCopy(lang);
      for (const key of Object.keys(copy) as (keyof typeof copy)[]) {
        if (key === "notFoundCode") continue;
        expect(copy[key]).not.toBe(SYSTEM_PAGES_COPY.en[key]);
      }
    }
  });
});
