import { describe, expect, it } from "vitest";
import { DEV_ORIGIN, PRODUCTION_ORIGIN, isAllowedOrigin, originFor, sessionActionUrl, webUrl } from "../src/lib/config";
import { DEFAULT_SETTINGS, sanitizeSettings } from "../src/lib/settings";
import { ringOffset, RING_CIRCUMFERENCE, workoutView } from "../src/lib/view";

describe("config", () => {
  it("release builds always use production", () => {
    expect(originFor("development", false)).toBe(PRODUCTION_ORIGIN);
    expect(originFor("development", true)).toBe(DEV_ORIGIN);
    expect(isAllowedOrigin(DEV_ORIGIN, false)).toBe(false);
    expect(isAllowedOrigin("https://evil.example", true)).toBe(false);
  });

  it("deep links stay on the FitConnect origin and allowlisted paths", () => {
    expect(sessionActionUrl(PRODUCTION_ORIGIN, "start")).toBe(
      "https://fitconnect-phi.vercel.app/train?fc_action=start&fc_source=extension"
    );
    expect(webUrl(PRODUCTION_ORIGIN, "//evil.example/x")).toBe("https://fitconnect-phi.vercel.app/dashboard");
    expect(webUrl(PRODUCTION_ORIGIN, "/admin")).toBe("https://fitconnect-phi.vercel.app/dashboard");
    expect(webUrl(PRODUCTION_ORIGIN, "/notifications")).toBe("https://fitconnect-phi.vercel.app/notifications");
  });
});

describe("settings", () => {
  it("defaults to pt-PT with every control visible", () => {
    expect(sanitizeSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS.lang).toBe("pt-PT");
  });
  it("drops malformed values", () => {
    const s = sanitizeSettings({ lang: "es-MX", controls: { persona: false, workout: "no" }, persona: "x", environment: "prod" });
    expect(s.lang).toBe("es");
    expect(s.controls).toEqual({ workout: true, session: true, notifications: true, persona: false });
    expect(s.persona).toBe("leo");
    expect(s.environment).toBe("production");
  });
});

describe("view", () => {
  it("missing readiness shows Sem dados and an empty ring", () => {
    expect(ringOffset(null)).toBe(RING_CIRCUMFERENCE);
    expect(ringOffset(150)).toBe(0);
    const v = workoutView("pt-PT", { title: null, durationMin: null, load: "UNKNOWN", readinessScore: null, identityComplete: true });
    expect(v.ring).toBe("Sem dados");
    expect(v.duration).toBe("Sem dados");
    expect(v.load).toBe("Carga: Sem dados");
    expect(v.title).toBe("Ainda não há treino planeado para hoje.");
  });
});
