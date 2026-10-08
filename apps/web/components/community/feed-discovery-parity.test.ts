import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { en } from "@/lib/i18n/locales/en";
import { pt } from "@/lib/i18n/locales/pt";
import { FEED_DISCOVERY_SECTIONS } from "./feed-discovery-sheet";

/**
 * The Feed "Descobrir" edge sheet exists on web (feed-discovery-sheet.tsx) and on
 * Android (FeedScreen.kt FeedDiscoverySheet). Same sections, same order, same pt/en copy.
 */
const repoRoot = path.resolve(process.cwd(), "../..");
const athleteRes = (folder: string) =>
  path.join(repoRoot, `android/athlete/src/main/res/${folder}/strings.xml`);
const feedKt = fs.readFileSync(
  path.join(repoRoot, "android/athlete/src/main/java/com/fitconnect/android/athlete/ui/feed/FeedScreen.kt"),
  "utf8"
);

function androidStrings(folder: string): Record<string, string> {
  const xml = fs.readFileSync(athleteRes(folder), "utf8");
  return Object.fromEntries(
    [...xml.matchAll(/<string name="([^"]+)">([^<]*)<\/string>/g)].map((m) => [
      m[1]!,
      m[2]!.replace(/\\'/g, "'").replace(/&amp;/g, "&")
    ])
  );
}

const SECTION_KEY: Record<string, string> = {
  profileIdentity: "profile",
  discoverSection: "discover",
  socialSection: "social",
  performanceSection: "performance",
  otherSection: "other"
};

const dicts = { pt, en } as const;

function webTitle(lang: "pt" | "en", testId: string, titleKey: string): string {
  const d = dicts[lang];
  if (testId === "feed_menu_profile") return d.mobileApp.nav.profile;
  if (testId === "feed_menu_find_coach") return d.nav.findCoach;
  return (d.zenith as Record<string, string>)[titleKey]!;
}

const ANDROID_ITEM: Record<string, string> = {
  feed_menu_profile: "profile",
  feed_menu_find_coach: "find_coach",
  feed_menu_find_specialist: "find_specialist",
  feed_menu_sports: "sports",
  feed_menu_programs: "programs",
  feed_menu_nearby: "nearby",
  feed_menu_community: "community",
  feed_menu_following: "following",
  feed_menu_saved: "saved",
  feed_menu_notifications: "notifications",
  feed_menu_history: "history",
  feed_menu_achievements: "achievements",
  feed_menu_records: "records",
  feed_menu_goals: "goals",
  feed_menu_help: "help"
};

describe("Feed discovery sheet parity: web vs Android", () => {
  it("lists the same entries in the same order", () => {
    const webIds = FEED_DISCOVERY_SECTIONS.flatMap((section) => section.items.map((item) => item.testId));
    const androidIds = [...feedKt.matchAll(/"(feed_menu_(?!open)[a-z_]+)"\)/g)].map((m) => m[1]!);
    expect(androidIds).toEqual(webIds);
  });

  it.each([
    ["pt", "values"],
    ["en", "values-en"]
  ] as const)("uses the web %s copy", (lang, folder) => {
    const strings = androidStrings(folder);
    const zenith = dicts[lang].zenith as Record<string, string>;
    expect(strings.athlete_discovery_title).toBe(zenith.discoverMenu);
    expect(strings.athlete_feed_close_discovery).toBe(zenith.closeDiscovery);
    expect(strings.athlete_feed_open_discovery).toBe(zenith.openDiscovery);
    expect(strings.athlete_feed_story_add).toBe(zenith.addStory);
    for (const section of FEED_DISCOVERY_SECTIONS) {
      expect(strings[`athlete_discovery_section_${SECTION_KEY[section.label]}`], section.label).toBe(
        zenith[section.label]
      );
      for (const item of section.items) {
        const key = ANDROID_ITEM[item.testId];
        expect(key, `${item.testId} has no Android key`).toBeDefined();
        expect(strings[`athlete_discovery_${key}`], item.testId).toBe(webTitle(lang, item.testId, item.title));
        expect(strings[`athlete_discovery_${key}_hint`], `${item.testId} hint`).toBe(zenith[item.hint]);
      }
    }
  });
});
