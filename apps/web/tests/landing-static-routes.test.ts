import { describe, expect, it } from "vitest";
import { GET as sceneSvg } from "@/app/zenith/scene/[file]/route";
import { GET as screenHtml } from "@/app/zenith/screen/[lang]/[file]/route";
import { landingZenithDe } from "@/lib/landing/copy-de";

const call = <P,>(handler: (req: Request, ctx: { params: Promise<P> }) => Promise<Response>, params: P) => handler(new Request("https://fitconnect.test/"), { params: Promise.resolve(params) });

describe("landing static assets (prerendered route handlers)", () => {
  it("serves each sport's art as a standalone SVG with token colours embedded", async () => {
    const res = await call(sceneSvg, { file: "bjj.svg" });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toMatch(/image\/svg\+xml/);
    const svg = await res.text();
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" ')).toBe(true);
    expect(svg).toMatch(/<style>svg\{--eos-floor:#[0-9a-f]{6}/i);
    expect(svg).not.toMatch(/<script|on[a-z]+=/i);
  });

  it("rejects unknown scenes and screens", async () => {
    expect((await call(sceneSvg, { file: "motocross.svg" })).status).toBe(404);
    expect((await call(screenHtml, { lang: "xx", file: "feed.html" })).status).toBe(404);
    expect((await call(screenHtml, { lang: "en", file: "admin.html" })).status).toBe(404);
  });

  it("serves product screens as localized, non-indexed HTML fragments", async () => {
    const res = await call(screenHtml, { lang: "de", file: "desktop-train.html" });
    expect(res.status).toBe(200);
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
    const html = await res.text();
    expect(html).toContain(landingZenithDe.train.screen.workout);
    expect(html).not.toMatch(/<script|<html|<body/i);
  });
});
