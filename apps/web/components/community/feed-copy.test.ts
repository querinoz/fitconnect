import { describe, expect, it } from "vitest";
import { FEED_COPY, localizeAgo, localizePostKind, localizeSport } from "./feed-copy";

describe("feed copy", () => {
  it("localizes repository age tokens", () => {
    expect(localizeAgo("32h ago", "pt")).toBe("há 32 h");
    expect(localizeAgo("5m ago", "pt")).toBe("há 5 min");
    expect(localizeAgo("1d ago", "pt")).toBe("há 1 dia");
    expect(localizeAgo("just now", "pt")).toBe("agora mesmo");
    expect(localizeAgo("32h ago", "en")).toBe("32h ago");
    expect(localizeAgo("ontem", "pt")).toBe("ontem");
  });

  it("localizes post kinds and sports, passing unknown values through", () => {
    expect(localizePostKind("Question", "pt")).toBe("Pergunta");
    expect(localizePostKind("Check-in", "pt")).toBe("Check-in");
    expect(localizePostKind("Other", "pt")).toBe("Other");
    expect(localizeSport("Running", "pt")).toBe("Corrida");
    expect(localizeSport("Running", "en")).toBe("Running");
    expect(localizeSport("Padel", "pt")).toBe("Padel");
  });

  it("has every key for every language", () => {
    const keys = Object.keys(FEED_COPY.en).sort();
    for (const copy of Object.values(FEED_COPY)) expect(Object.keys(copy).sort()).toEqual(keys);
  });
});
