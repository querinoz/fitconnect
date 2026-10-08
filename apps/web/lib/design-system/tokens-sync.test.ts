import { describe, it, expect } from "vitest";
import { COLOR_TOKENS, RADIUS_TOKENS } from "@fitconnect/design-tokens";
import fs from "node:fs";
import path from "node:path";
import tailwindConfig from "../../tailwind.config";

/**
 * Drift check between packages/design-tokens (source for Android via
 * scripts/generate-kotlin-tokens.mjs) and the hand-written web CSS.
 *
 * Every COLOR_TOKENS entry must either match a CSS variable in elite-os.css
 * (found automatically by name) or be listed in NOT_ON_WEB with a reason.
 */

/** Normalize hex / rgba for comparison (#070B14 === #070b14). */
function norm(value: string): string {
  return value.toLowerCase().replace(/\s/g, "").replace(/^#/, "");
}

function kebab(key: string): string {
  return key
    .replace(/([a-z])([A-Z0-9])/g, "$1-$2")
    .replace(/([0-9])([A-Z])/g, "$1-$2")
    .toLowerCase();
}

const css = fs.readFileSync(path.resolve(process.cwd(), "app/elite-os.css"), "utf8");

/** First declaration wins: the :root block comes first in elite-os.css. */
const cssVars: Record<string, string> = {};
for (const m of css.matchAll(/--([\w-]+)\s*:\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|[\d.]+px)/g)) {
  if (!(m[1]! in cssVars)) cssVars[m[1]!] = m[2]!;
}

/** Token names whose CSS variable does not follow the kebab-case rule. */
const CSS_ALIASES: Partial<Record<keyof typeof COLOR_TOKENS, string>> = {
  chartSeries1: "eos-chart-1",
  chartSeries2: "eos-chart-2",
  chartSeries3: "eos-chart-3",
  chartSeries4: "eos-chart-4",
  neuMuted: "eos-neu-text-muted"
};

/** Tokens with no web CSS variable yet. Keep this list short and honest. */
const NOT_ON_WEB: Partial<Record<keyof typeof COLOR_TOKENS, string>> = {
  cyan: "native-only accent; web uses telemetry",
  lightFloor: "light theme palette is Android-only today",
  lightSurface: "light theme palette is Android-only today",
  lightSurfaceContainer: "light theme palette is Android-only today",
  lightOnSurface: "light theme palette is Android-only today",
  lightOnSurfaceMuted: "light theme palette is Android-only today"
};

function cssVarFor(key: keyof typeof COLOR_TOKENS): string | undefined {
  const alias = CSS_ALIASES[key];
  if (alias) return alias;
  return [`eos-${kebab(key)}`, kebab(key)].find((name) => name in cssVars);
}

const colorKeys = Object.keys(COLOR_TOKENS) as Array<keyof typeof COLOR_TOKENS>;

describe("COLOR_TOKENS ↔ elite-os.css sync", () => {
  it.each(colorKeys.filter((key) => !(key in NOT_ON_WEB)))(
    "COLOR_TOKENS.%s has a matching CSS variable",
    (key) => {
      const name = cssVarFor(key);
      expect(name, `no --eos-${kebab(key)} or --${kebab(key)} in elite-os.css`).toBeDefined();
      expect(cssVars[name!], `missing --${name}`).toBeDefined();
      expect(norm(cssVars[name!]!), `--${name}`).toBe(norm(COLOR_TOKENS[key]));
    }
  );

  it("NOT_ON_WEB only lists real tokens that truly have no CSS variable", () => {
    for (const key of Object.keys(NOT_ON_WEB) as Array<keyof typeof COLOR_TOKENS>) {
      expect(key in COLOR_TOKENS, `${key} is not a COLOR_TOKENS key`).toBe(true);
      expect(cssVarFor(key), `${key} now has a CSS variable; remove it from NOT_ON_WEB`).toBeUndefined();
    }
  });

  it("covers almost every colour token", () => {
    expect(Object.keys(NOT_ON_WEB).length).toBeLessThanOrEqual(6);
    expect(colorKeys.length).toBeGreaterThan(80);
  });
});

describe("RADIUS_TOKENS ↔ web radii", () => {
  it.each([
    ["nested", "eos-radius-nested"],
    ["control", "eos-radius-control"],
    ["card", "eos-radius-card"],
    ["modal", "eos-radius-modal"]
  ] as const)("RADIUS_TOKENS.%s matches --%s", (key, cssName) => {
    expect(cssVars[cssName], `missing --${cssName}`).toBeDefined();
    expect(cssVars[cssName]).toBe(`${RADIUS_TOKENS[key]}px`);
  });

  it("Tailwind rounded-glass and rounded-glass-lg use the token values", () => {
    const radius = (tailwindConfig.theme?.extend?.borderRadius ?? {}) as Record<string, string>;
    expect(radius.glass).toBe(`${RADIUS_TOKENS.glass}px`);
    expect(radius["glass-lg"]).toBe(`${RADIUS_TOKENS.modal}px`);
  });
});
