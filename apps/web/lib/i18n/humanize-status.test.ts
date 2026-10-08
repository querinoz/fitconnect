import { describe, expect, it } from "vitest";
import { humanizeDict, humanizeStatusText } from "./humanize-status";
import { dict } from "./index";

function collect(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collect(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => collect(v, out));
  return out;
}

describe("humanizeStatusText", () => {
  it("replaces raw tokens with a localized label", () => {
    expect(humanizeStatusText("Apple Health NOT_VERIFIED", "pt")).toBe("Apple Health por confirmar");
    expect(humanizeStatusText("NOT_VERIFIED on device", "en")).toBe("Unverified on device");
    expect(humanizeStatusText("STATUS · NOT_VERIFIED", "es")).toBe("STATUS · SIN VERIFICAR");
    expect(humanizeStatusText("Estado: DATA REQUIRED", "pt")).toBe("Estado: Sem dados");
  });

  it("keeps non-string leaves", () => {
    expect(humanizeDict({ a: 1, b: ["NOT_VERIFIED"], c: null }, "de")).toEqual({
      a: 1,
      b: ["Nicht verifiziert"],
      c: null
    });
  });

  it("no eager dictionary shows a raw status enum", () => {
    for (const lang of ["pt", "en"] as const) {
      const leaks = collect(dict[lang]).filter((s) => /\bNOT_VERIFIED\b|\bDATA[ _]REQUIRED\b/.test(s));
      expect(leaks).toEqual([]);
    }
  });
});
