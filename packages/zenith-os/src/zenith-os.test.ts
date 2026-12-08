import { describe, expect, it } from "vitest";
import { activeNavItem } from "./navigation";
import { glassContract } from "./glass";
import { motionDurations } from "./motion";
import { rankCommands } from "./command";
import { visibleModules } from "./modules";
import { FITCONNECT_THEME, STUDIO_THEME } from "./theme";

describe("zenith-os", () => {
  it("keeps the FitConnect accent and a separate studio theme", () => {
    expect(FITCONNECT_THEME.accent).toBe("#C8FF00");
    expect(FITCONNECT_THEME.floor).toBe("#070B14");
    expect(STUDIO_THEME.id).not.toBe(FITCONNECT_THEME.id);
    expect(STUDIO_THEME.accent).not.toBe("#F97316");
  });

  it("treats blur as level 1 and keeps cinematic runtime off", () => {
    expect(glassContract(1)).toMatchObject({ displacement: 0, runtime: "css", fallback: 0 });
    expect(glassContract(2)).toMatchObject({ displacement: 12, runtime: "svg-sample", fallback: 1 });
    expect(glassContract(3).runtime).toBe("off");
  });

  it("zeroes motion when reduction is requested", () => {
    expect(motionDurations(true)).toEqual({ microMs: 0, uiMs: 0, screenMs: 0 });
  });

  it("does not mark an unmatched path as the first destination", () => {
    const items = [
      { id: "feed", href: "/feed", label: "Feed" },
      { id: "map", href: "/map", label: "Map" }
    ];
    expect(activeNavItem("/train", items)).toBeNull();
    expect(activeNavItem("/map/spots", items)?.id).toBe("map");
  });

  it("ranks commands by the visible label and hides locked modules", () => {
    const ranked = rankCommands("session", [
      { id: "home", label: "Dashboard", group: "navigation", keywords: ["today"] },
      { id: "sessions", label: "Sessions", group: "navigation", keywords: ["calendar"] }
    ]);
    expect(ranked.map((item) => item.id)).toEqual(["sessions"]);
    expect(
      visibleModules(
        [
          { id: "train", title: "Train" },
          { id: "billing", title: "Billing", requiredPermission: "billing.read" }
        ],
        new Set(["athlete"])
      ).map((item) => item.id)
    ).toEqual(["train"]);
  });
});
