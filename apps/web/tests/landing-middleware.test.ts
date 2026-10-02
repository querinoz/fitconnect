import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { middleware } from "@/middleware";
import { isLandingPath } from "@/lib/landing/landing-path";

function req(path: string, headers: Record<string, string> = {}) {
  return new NextRequest(new URL(path, "https://fitconnect.test"), { headers });
}

const rewriteOf = (res: Response) => res.headers.get("x-middleware-rewrite");

describe("landing language routing (middleware.ts → app/landing/[lang])", () => {
  it("serves `/` from the prerendered landing chosen by cookie", async () => {
    const res = await middleware(req("/", { cookie: "fitconnect.lang=de" }));
    expect(rewriteOf(res)).toMatch(/\/landing\/de$/);
    expect(res.headers.get("vary")).toMatch(/Cookie/);
  });

  it("falls back to Accept-Language, then the default language", async () => {
    expect(rewriteOf(await middleware(req("/", { "accept-language": "fr-FR,fr;q=0.9" })))).toMatch(/\/landing\/fr$/);
    expect(rewriteOf(await middleware(req("/")))).toMatch(/\/landing\/pt$/);
  });

  it("`?lang=` (hreflang alternates) wins, keeps the URL and remembers the choice", async () => {
    const res = await middleware(req("/?lang=it", { cookie: "fitconnect.lang=en" }));
    expect(rewriteOf(res)).toMatch(/\/landing\/it$/);
    expect(res.headers.get("set-cookie")).toMatch(/fitconnect\.lang=it/);
  });

  it("ignores unknown languages", async () => {
    expect(rewriteOf(await middleware(req("/?lang=xx", { "accept-language": "es" })))).toMatch(/\/landing\/es$/);
  });

  it("the internal route is not a public URL", async () => {
    const res = await middleware(req("/landing/es"));
    expect(res.status).toBeGreaterThanOrEqual(300);
    expect(res.status).toBeLessThan(400);
    expect(res.headers.get("location")).toBe("https://fitconnect.test/?lang=es");
  });

  it("both spellings of the landing are recognised by the runtime gates", () => {
    expect(isLandingPath("/")).toBe(true);
    expect(isLandingPath("/landing/en")).toBe(true);
    expect(isLandingPath("/landing/en/")).toBe(true);
    expect(isLandingPath("/landing")).toBe(false);
    expect(isLandingPath("/dashboard")).toBe(false);
    expect(isLandingPath(null)).toBe(false);
  });
});
