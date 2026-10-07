import { describe, expect, it } from "vitest";
import { de } from "./locales/de";
import { en } from "./locales/en";
import { es } from "./locales/es";
import { fr } from "./locales/fr";
import { it as itLocale } from "./locales/it";
import { pt } from "./locales/pt";

const locales = { de, en, es, fr, it: itLocale, pt };

describe("assistant coach match copy", () => {
  it("does not invent a coach, a rating, or a price in any locale", () => {
    for (const [code, dict] of Object.entries(locales)) {
      const coach = dict.ai.canned.find((item) => /ericeira/i.test(item.prompt));
      expect(coach, code).toBeTruthy();
      expect(coach?.answer, code).toMatch(/UNAVAILABLE/);
      expect(coach?.answer, code).toMatch(/NOT_CONNECTED/);
      expect(coach?.answer, code).not.toMatch(/Hana|Okafor|4[.,]99|96|€\s?70|70\s?€/i);
    }
  });
});
