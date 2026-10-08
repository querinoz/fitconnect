import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { getAuthenticatedNavGroups } from "./authenticated-ia";

/**
 * Web and Android share one athlete menu: same ids, groups and labels.
 * Android list: android/athlete/.../navigation/AthleteMenu.kt (AthleteMenu.items).
 * A web id missing on Android must be in AthleteMenu.WEB_ONLY with a reason,
 * and an Android-only id must be in AthleteMenu.ANDROID_ONLY.
 */
const repoRoot = path.resolve(process.cwd(), "../..");
const kotlinPath = path.join(
  repoRoot,
  "android/athlete/src/main/java/com/fitconnect/android/athlete/navigation/AthleteMenu.kt"
);
const stringsPath = (folder: string) =>
  path.join(repoRoot, `android/athlete/src/main/res/${folder}/strings.xml`);

const kotlin = fs.readFileSync(kotlinPath, "utf8");

function block(name: string): string {
  const start = kotlin.indexOf(`val ${name}`);
  expect(start, `AthleteMenu.${name} not found`).toBeGreaterThan(-1);
  const end = kotlin.indexOf("\n    )", start);
  return kotlin.slice(start, end);
}

type AndroidItem = { id: string; group: string; labelKey: string };

const androidItems: AndroidItem[] = [
  ...block("items").matchAll(
    /item\("([a-z-]+)",\s*AthleteMenuGroup\.([A-Z]+),\s*AthleteDest\.[A-Z_]+,\s*R\.string\.([a-z_]+)\)/g
  )
].map((m) => ({ id: m[1]!, group: m[2]!.toLowerCase(), labelKey: m[3]! }));

const mapKeys = (name: string) =>
  new Set([...block(name).matchAll(/"([a-z-]+)" to "[^"]+"/g)].map((m) => m[1]!));

const webOnly = mapKeys("WEB_ONLY");
const androidOnly = mapKeys("ANDROID_ONLY");

function androidStrings(folder: string): Record<string, string> {
  const xml = fs.readFileSync(stringsPath(folder), "utf8");
  return Object.fromEntries(
    [...xml.matchAll(/<string name="([^"]+)">([^<]*)<\/string>/g)].map((m) => [m[1]!, m[2]!])
  );
}

function webItems(lang: "pt" | "en") {
  return getAuthenticatedNavGroups(lang, "athlete").flatMap((group) =>
    group.items.map((item) => ({ id: item.id, group: group.id, label: item.label }))
  );
}

describe("athlete menu parity: web FEATURES vs Android AthleteMenu", () => {
  it("parses the Android list", () => {
    expect(androidItems.length).toBeGreaterThan(15);
  });

  it("every web athlete entry is on Android or listed in WEB_ONLY", () => {
    const androidIds = new Set(androidItems.map((item) => item.id));
    const missing = webItems("pt")
      .map((item) => item.id)
      .filter((id) => !androidIds.has(id) && !webOnly.has(id));
    expect(missing).toEqual([]);
  });

  it("every Android entry is on the web or listed in ANDROID_ONLY", () => {
    const webIds = new Set(webItems("pt").map((item) => item.id));
    const missing = androidItems.map((item) => item.id).filter((id) => !webIds.has(id) && !androidOnly.has(id));
    expect(missing).toEqual([]);
  });

  it("exception lists stay honest", () => {
    const webIds = new Set(webItems("pt").map((item) => item.id));
    const androidIds = new Set(androidItems.map((item) => item.id));
    for (const id of webOnly) {
      expect(webIds.has(id), `${id} in WEB_ONLY but not a web athlete entry`).toBe(true);
      expect(androidIds.has(id), `${id} in WEB_ONLY but present on Android`).toBe(false);
    }
    for (const id of androidOnly) {
      expect(webIds.has(id), `${id} in ANDROID_ONLY but the web has it`).toBe(false);
    }
  });

  it("shared entries sit in the same group", () => {
    const web = new Map(webItems("pt").map((item) => [item.id, item.group]));
    for (const item of androidItems) {
      if (web.has(item.id)) expect(item.group, item.id).toBe(web.get(item.id));
    }
  });

  it.each([
    ["pt", "values"],
    ["en", "values-en"]
  ] as const)("shared entries use the web %s label", (lang, folder) => {
    const strings = androidStrings(folder);
    const web = new Map(webItems(lang).map((item) => [item.id, item.label]));
    for (const item of androidItems) {
      expect(strings[item.labelKey], `missing ${item.labelKey} in ${folder}`).toBeDefined();
      if (web.has(item.id)) expect(strings[item.labelKey], item.id).toBe(web.get(item.id));
    }
  });
});
