import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DICTIONARIES, LANGS, normalizeLang } from "../src/lib/i18n";
// @ts-ignore build script is plain JS
import { buildManifest } from "../build.mjs";

const base = JSON.parse(readFileSync(new URL("../src/manifest.base.json", import.meta.url), "utf8"));
const html = ["popup.html", "options.html"].map((f) => readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8")).join("\n");

describe("i18n", () => {
  it("every language has every key, non-empty", () => {
    const keys = Object.keys(DICTIONARIES["pt-PT"]).sort();
    for (const lang of LANGS) {
      expect(Object.keys(DICTIONARIES[lang]).sort()).toEqual(keys);
      for (const k of keys) expect((DICTIONARIES[lang] as Record<string, string>)[k].trim()).not.toBe("");
    }
  });
  it("translations are really translated (not copied from pt-PT)", () => {
    for (const k of ["today", "signIn", "privacyNote", "noUnread"] as const) {
      expect(DICTIONARIES.en[k]).not.toBe(DICTIONARIES["pt-PT"][k]);
      expect(DICTIONARIES.es[k]).not.toBe(DICTIONARIES["pt-PT"][k]);
    }
  });
  it("every data-i18n key used in HTML exists", () => {
    const used = [...html.matchAll(/data-i18n(?:-placeholder)?="([^"]+)"/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(10);
    for (const k of used) expect(DICTIONARIES["pt-PT"]).toHaveProperty(k);
  });
  it("normalizes language and defaults to pt-PT", () => {
    expect(normalizeLang(undefined)).toBe("pt-PT");
    expect(normalizeLang("pt-BR")).toBe("pt-PT");
    expect(normalizeLang("en-US")).toBe("en");
  });
  it("chrome _locales exist for pt_PT, en, es", () => {
    const dirs = readdirSync(new URL("../src/_locales", import.meta.url));
    expect(dirs.sort()).toEqual(["en", "es", "pt_PT"]);
  });
});

describe("manifest", () => {
  it("is MV3 with minimal permissions", () => {
    expect(base.manifest_version).toBe(3);
    expect(base.permissions.sort()).toEqual(["alarms", "storage"]);
    expect(base.default_locale).toBe("pt_PT");
    const all = JSON.stringify(base);
    expect(all).not.toMatch(/<all_urls>|\*:\/\/\*\/|"tabs"|cookies|webRequest|scripting/);
  });
  it("release only talks to production; dev adds localhost:3002 only", () => {
    expect(buildManifest(base, false).host_permissions).toEqual(["https://fitconnect-phi.vercel.app/*"]);
    expect(buildManifest(base, true).host_permissions).toEqual([
      "https://fitconnect-phi.vercel.app/*",
      "http://localhost:3002/*"
    ]);
  });
  it("forbids remote scripts", () => {
    expect(base.content_security_policy.extension_pages).toContain("script-src 'self'");
    expect(html).not.toMatch(/<script[^>]+src="https?:/);
  });
});
