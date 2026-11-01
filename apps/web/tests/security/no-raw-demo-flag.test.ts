import { readdirSync, readFileSync, statSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import { isDemoFlagOn } from "@/lib/env/demo-production-guard.mjs";

const e = (o: Record<string, string>) => o as unknown as NodeJS.ProcessEnv;
const ROOT = join(__dirname, "..", "..");
const ALLOW = new Set(["lib/env/demo-production-guard.mjs", "lib/env/app-env.mjs", "lib/auth/middleware-auth.ts"]);
function walk(dir: string, out: string[] = []) {
  for (const n of readdirSync(dir)) {
    if (["node_modules", ".next", "tests", "e2e"].includes(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|mjs)$/.test(n) && !/\.test\./.test(n)) out.push(p);
  }
  return out;
}

describe("demo flag is only read through the central guard", () => {
  it("no raw NEXT_PUBLIC_DEMO_MODE comparisons outside the guard", () => {
    const offenders = ["app", "components", "lib", "middleware.ts"].flatMap((d) => {
      const p = join(ROOT, d);
      return statSync(p).isDirectory() ? walk(p) : [p];
    }).filter((f) => {
      const rel = f.slice(ROOT.length + 1).replace(/\\/g, "/");
      return !ALLOW.has(rel) && /NEXT_PUBLIC_DEMO_MODE\s*[!=]==/.test(readFileSync(f, "utf8"));
    });
    expect(offenders).toEqual([]);
  });
  it("isDemoFlagOn is false on production deployments", () => {
    expect(isDemoFlagOn(e({ NEXT_PUBLIC_DEMO_MODE: "true", VERCEL_ENV: "production" }))).toBe(false);
    expect(isDemoFlagOn(e({ NEXT_PUBLIC_DEMO_MODE: "true", VERCEL_ENV: "preview" }))).toBe(true);
    expect(isDemoFlagOn(e({}))).toBe(false);
  });
});
