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
import { athletePlatformSurfaces, planPriceLabel } from "./pricing-display";
import {
  PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR,
  PLAN_PRICES_EUR,
  planAmountCents,
  type BillingPeriod,
  type SubscriptionPlan
} from "./plans";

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
      expect(copy.platformPriceAnnual).toContain("{equivalent}");
      expect(copy.platformPriceMonthly).not.toMatch(/\d/);
      expect(copy.platformPriceAnnual).not.toMatch(/\d/);

      for (const period of periods) {
        const surfaces = athletePlatformSurfaces(period, {
          subtitle: copy.subtitle,
          monthly: copy.platformPriceMonthly,
          annual: copy.platformPriceAnnual
        });
        const sourced = PLAN_PRICES_EUR.athlete[period];
        const expectedAmounts =
          period === "annual"
            ? [PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR.athlete, sourced]
            : [sourced];
        expect(surfaces.amountEur).toBe(sourced);
        expect(surfaces.hero).toContain(surfaces.athletePrice);
        expect(currencyAmounts(surfaces.hero)).toEqual(expectedAmounts);
        expect(currencyAmounts(surfaces.athletePrice)).toEqual(currencyAmounts(surfaces.hero));
        expect(surfaces.interval).toBe(period === "annual" ? "year" : "month");
        const template =
          period === "annual" ? copy.platformPriceAnnual : copy.platformPriceMonthly;
        const filled =
          period === "annual"
            ? template
                .replaceAll("{equivalent}", String(PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR.athlete))
                .replaceAll("{amount}", String(sourced))
            : template.replaceAll("{amount}", String(sourced));
        expect(surfaces.athletePrice).toBe(filled);
      }
    }
  );

  it("annual copy in all six locales shows the monthly equivalent and the yearly total", () => {
    const athleteAnnual: Record<string, string> = {
      en: "€9/mo, billed annually (€108/year)",
      pt: "€9/mês, faturado anualmente (€108/ano)",
      es: "9 €/mes, facturado anualmente (108 €/año)",
      fr: "9 €/mois, facturé annuellement (108 €/an)",
      de: "9 €/Monat, jährlich abgerechnet (108 €/Jahr)",
      it: "9 €/mese, fatturato annualmente (108 €/anno)"
    };
    const teamAnnual: Record<string, string> = {
      en: "€24/mo, billed annually (€288/year)",
      pt: "€24/mês, faturado anualmente (€288/ano)",
      es: "24 €/mes, facturado anualmente (288 €/año)",
      fr: "24 €/mois, facturé annuellement (288 €/an)",
      de: "24 €/Monat, jährlich abgerechnet (288 €/Jahr)",
      it: "24 €/mese, fatturato annualmente (288 €/anno)"
    };
    const paidPlans: SubscriptionPlan[] = ["athlete", "team", "coach"];

    for (const [code, dict] of Object.entries(locales)) {
      const copy = dict.pricingPage;
      const templates = {
        monthly: copy.platformPriceMonthly,
        annual: copy.platformPriceAnnual
      };
      const surfaces = athletePlatformSurfaces("annual", {
        subtitle: copy.subtitle,
        ...templates
      });
      expect(surfaces.athletePrice, code).toBe(athleteAnnual[code]);
      expect(surfaces.hero, code).toContain(athleteAnnual[code]);
      expect(surfaces.hero, code).not.toMatch(/€\s*9\s*\/\s*(year|ano|año|an\b|Jahr|anno)/);
      expect(planPriceLabel("team", "annual", templates), code).toBe(teamAnnual[code]);
      expect(planPriceLabel("coach", "annual", templates), code).toBe(teamAnnual[code]);
      expect(surfaces.athletePrice, code).not.toMatch(/€\s*9\s*\/\s*year|€9\/ano|9 €\/Jahr|9 €\/anno|9 €\/año|9 €\/an\b/);
      expect(teamAnnual[code], code).not.toMatch(/€24\/year|€24\/ano|24 €\/Jahr|24 €\/anno|24 €\/año|24 €\/an\b/);

      for (const plan of paidPlans) {
        const equivalent = PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR[plan];
        expect(planAmountCents(plan, "annual"), `${code} ${plan}`).toBe(equivalent * 12 * 100);
        expect(PLAN_PRICES_EUR[plan].monthly, plan).toBe(plan === "athlete" ? 12 : 29);
      }
    }
  });

  it("fails if the annual label is only a per-month rate or the monthly-equivalent per year", () => {
    for (const [code, dict] of Object.entries(locales)) {
      const copy = dict.pricingPage;
      const surfaces = athletePlatformSurfaces("annual", {
        subtitle: copy.subtitle,
        monthly: copy.platformPriceMonthly,
        annual: copy.platformPriceAnnual
      });
      const yearly = String(PLAN_PRICES_EUR.athlete.annual);
      const equivalent = String(PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR.athlete);
      const monthLabeledWithYearly = copy.platformPriceMonthly.replaceAll("{amount}", yearly);
      const monthLabeledWithEquivalent = copy.platformPriceMonthly.replaceAll("{amount}", equivalent);
      expect(surfaces.interval, code).toBe("year");
      expect(surfaces.hero, code).toContain(surfaces.athletePrice);
      expect(surfaces.hero, code).not.toContain(monthLabeledWithYearly);
      expect(surfaces.athletePrice, code).not.toBe(monthLabeledWithEquivalent);
      expect(currencyAmounts(surfaces.athletePrice), code).toEqual([
        PLAN_ANNUAL_MONTHLY_EQUIVALENT_EUR.athlete,
        PLAN_PRICES_EUR.athlete.annual
      ]);
      expect(surfaces.athletePrice, code).toContain(yearly);
      expect(PLAN_PRICES_EUR.athlete.annual).toBe(108);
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
