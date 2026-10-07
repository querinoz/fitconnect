import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { de } from "../i18n/locales/de";
import { en } from "../i18n/locales/en";
import { es } from "../i18n/locales/es";
import { fr } from "../i18n/locales/fr";
import { it as itLocale } from "../i18n/locales/it";
import { pt } from "../i18n/locales/pt";
import { athletePlatformSurfaces } from "./pricing-display";
import { PLAN_PRICES_EUR, type BillingPeriod } from "./plans";

const locales = { de, en, es, fr, it: itLocale, pt };
const periods: BillingPeriod[] = ["monthly", "annual"];

/** Currency amounts only. A "12-month contract" is not a price. */
function currencyAmounts(text: string): number[] {
  const found: number[] = [];
  const re = /€\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*€/g;
  for (const match of text.matchAll(re)) {
    found.push(Number((match[1] ?? match[2]).replace(",", ".")));
  }
  return found;
}

describe("pricing hero and athlete card", () => {
  it.each(Object.entries(locales))(
    "%s hero and athlete card share the sourced charge",
    (_code, dict) => {
      const copy = dict.pricingPage;
      expect(copy.subtitle).toContain("{price}");
      expect(copy.subtitle).not.toMatch(/€\s*\d|\d+\s*€/);
      expect(copy.platformPriceMonthly).toContain("{amount}");
      expect(copy.platformPriceAnnual).toContain("{amount}");
      expect(copy.platformPriceMonthly).not.toMatch(/\d/);
      expect(copy.platformPriceAnnual).not.toMatch(/\d/);

      for (const period of periods) {
        const surfaces = athletePlatformSurfaces(period, {
          subtitle: copy.subtitle,
          monthly: copy.platformPriceMonthly,
          annual: copy.platformPriceAnnual
        });
        const sourced = PLAN_PRICES_EUR.athlete[period];
        expect(surfaces.amountEur).toBe(sourced);
        expect(surfaces.hero).toContain(surfaces.athletePrice);
        expect(currencyAmounts(surfaces.hero)).toEqual([sourced]);
        expect(currencyAmounts(surfaces.athletePrice)).toEqual(currencyAmounts(surfaces.hero));
        expect(surfaces.interval).toBe(period === "annual" ? "year" : "month");
        const template =
          period === "annual" ? copy.platformPriceAnnual : copy.platformPriceMonthly;
        expect(surfaces.athletePrice).toBe(template.replaceAll("{amount}", String(sourced)));
      }
    }
  );

  it("fails if the annual hero still says per month", () => {
    for (const [code, dict] of Object.entries(locales)) {
      const copy = dict.pricingPage;
      const surfaces = athletePlatformSurfaces("annual", {
        subtitle: copy.subtitle,
        monthly: copy.platformPriceMonthly,
        annual: copy.platformPriceAnnual
      });
      const annualAmount = String(PLAN_PRICES_EUR.athlete.annual);
      const monthLabeled = copy.platformPriceMonthly.replaceAll("{amount}", annualAmount);
      expect(surfaces.interval, code).toBe("year");
      expect(surfaces.hero, code).toContain(surfaces.athletePrice);
      expect(surfaces.hero, code).not.toContain(monthLabeled);
      expect(surfaces.athletePrice, code).not.toContain(copy.perMonth);
      expect(surfaces.hero, code).not.toMatch(/\/mês|\/mo\b/);
    }
  });

  it("fails when the hero currency amount is not the athlete card amount", () => {
    const surfaces = athletePlatformSurfaces("annual", {
      subtitle: "€12/mo for the platform. {price}",
      monthly: "€{amount}/mo",
      annual: "€{amount}/year"
    });
    expect(currencyAmounts(surfaces.hero)).not.toEqual(currencyAmounts(surfaces.athletePrice));
  });

  it("fails when a currency amount is not in plan config", () => {
    const surfaces = athletePlatformSurfaces("monthly", {
      subtitle: "{price} plus €99 onboarding",
      monthly: "€{amount}/mo",
      annual: "€{amount}/year"
    });
    const sourced = new Set(Object.values(PLAN_PRICES_EUR.athlete));
    const unsourced = currencyAmounts(surfaces.hero).filter((amount) => !sourced.has(amount));
    expect(unsourced).not.toEqual([]);
  });

  it("renders the pricing page from the shared surfaces, with no hardcoded currency amount", () => {
    const page = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../../app/(marketing)/pricing/page.tsx"),
      "utf8"
    );
    expect(page).toContain("surfaces.hero");
    expect(page).toContain("surfaces.athletePrice");
    expect(page).toContain("athletePlatformSurfaces");
    expect(page).not.toMatch(/€\s*\d|\d+\s*€/);
    expect(page).not.toMatch(/annual:\s*9\b|monthly:\s*12\b/);
    expect(page).not.toMatch(/price\s*\*\s*12/);
  });

  it("de and it athlete cards no longer use the French description", () => {
    const french = "Tout pour des progrès sérieux. Payez les séances en plus.";
    const leftover = /Tout pour|progrès|Payez les séances/;
    expect(fr.pricingPage.plans.athlete.desc).toBe(french);
    expect(de.pricingPage.plans.athlete.desc).not.toBe(french);
    expect(itLocale.pricingPage.plans.athlete.desc).not.toBe(french);
    expect(de.pricingPage.plans.athlete.desc).not.toMatch(leftover);
    expect(itLocale.pricingPage.plans.athlete.desc).not.toMatch(leftover);
    expect(de.pricingPage.plans.athlete.desc).toMatch(/Fortschritt/);
    expect(itLocale.pricingPage.plans.athlete.desc).toMatch(/progresso/);
    expect(de.pricingPage.plans.athlete.desc).not.toMatch(/\d/);
    expect(itLocale.pricingPage.plans.athlete.desc).not.toMatch(/\d/);
  });
});
