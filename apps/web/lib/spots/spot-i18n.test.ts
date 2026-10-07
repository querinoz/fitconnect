import { describe, expect, it } from "vitest";
import { de } from "@/lib/i18n/locales/de";
import { en } from "@/lib/i18n/locales/en";
import { es } from "@/lib/i18n/locales/es";
import { fr } from "@/lib/i18n/locales/fr";
import { it as itLocale } from "@/lib/i18n/locales/it";
import { pt } from "@/lib/i18n/locales/pt";
import { SPOT_SPORT_OPTIONS } from "./spot-sports";

const catalogs = { en, pt, es, fr, de, it: itLocale };

const required = [
  "addSpot",
  "addSpotTitle",
  "sport",
  "name",
  "description",
  "visibility",
  "public",
  "private",
  "secret",
  "submitForReview",
  "locationTap",
  "noRatings",
  "distance",
  "skill",
  "rating",
  "waves",
  "period",
  "wind",
  "temperature",
  "precipitation",
  "indoor",
  "allSports",
  "chipAll",
  "chipMaster",
  "chipSecret",
  "chipBeginner",
  "chipAmateur",
  "chipPro",
  "qualityUnavailable"
] as const;

describe("spot card and add-spot catalogs", () => {
  it("has the spot strings and every sport name in en, pt, es, fr, de, and it", () => {
    for (const [code, catalog] of Object.entries(catalogs)) {
      for (const key of required) {
        expect(catalog.spot[key].trim().length, `${code}.${key}`).toBeGreaterThan(0);
      }
      for (const sport of SPOT_SPORT_OPTIONS) {
        const name = (catalog.spotSport as Record<string, string>)[sport.id];
        expect(name?.trim().length, `${code}.${sport.id}`).toBeGreaterThan(0);
      }
    }
    expect(pt.spot.addSpot).toBe("Adicionar spot");
    expect(pt.spot.addSpotTitle).toBe("Adicionar um spot");
    expect(pt.spot.locationTap).toBe("Local: toque no mapa");
    expect(pt.spot.waves).toBe("Ondas");
    expect(pt.spot.period).toBe("Período");
    expect(pt.spot.wind).toBe("Vento");
    expect(pt.spot.noRatings).toBe("Ainda sem avaliações");
    expect(pt.spotSport.BASKETBALL).toBe("Basquetebol");
    expect(pt.spotSport.SURF).toBe("Surf");
    expect(pt.spot.qualityUnavailable).toBe("Indisponível");
    expect(pt.spot.chipAll).toBe("Todos");
    expect(pt.spot.chipSecret).toBe("Secreto");
    expect(pt.spot.chipBeginner).toBe("Iniciante");
    expect(pt.spotSurface.sand).toBe("areia");
    expect(pt.spot.allSports).toBe("Todos");
    for (const code of Object.keys(catalogs) as Array<keyof typeof catalogs>) {
      expect(Object.keys(en.spotSurface).sort()).toEqual(Object.keys(catalogs[code].spotSurface).sort());
      expect(catalogs[code].spot.qualityUnavailable).not.toBe("UNAVAILABLE");
    }
    expect(es.spot.waves).not.toBe(en.spot.waves);
    expect(fr.spot.waves).not.toBe(en.spot.waves);
    expect(de.spot.waves).not.toBe(en.spot.waves);
    expect(itLocale.spot.waves).not.toBe(en.spot.waves);
    expect(Object.keys(en.spotSport).sort()).toEqual(Object.keys(pt.spotSport).sort());
    expect(Object.keys(en.spotSport).sort()).toEqual(Object.keys(es.spotSport).sort());
    expect(Object.keys(en.spotSport).sort()).toEqual(Object.keys(fr.spotSport).sort());
    expect(Object.keys(en.spotSport).sort()).toEqual(Object.keys(de.spotSport).sort());
    expect(Object.keys(en.spotSport).sort()).toEqual(Object.keys(itLocale.spotSport).sort());
  });
});
