import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { landingZenithEn } from "@/lib/landing/copy-en";
import { renderStatic } from "@/lib/landing/static-markup";
import { DesktopScreen, FeedScreen, TrainScreen, WatchScreen } from "./product-screens";
import { DesktopFrame, PhoneFrame, sanitizeScreenHtml, WatchFrame } from "./frames";

const ATTACKS = [
  `<img src="x" onerror="alert(1)">`,
  `<script>alert(1)</script>`,
  `<svg><script>alert(1)</script><circle onload="alert(1)" /></svg>`,
  `<a href="javascript:alert(1)">click</a>`,
  `<iframe src="javascript:alert(1)"></iframe>`,
  `<object data="javascript:alert(1)"></object>`,
  `<embed src="javascript:alert(1)">`,
  `<form action="https://evil.example"><input name="token"></form>`,
  `<div style="background:url(javascript:alert(1))">styled</div>`,
  `<math><mi><mglyph><style><!--</style><img title="--&gt;&lt;img src=1 onerror=alert(1)&gt;"></math>`,
  `<svg><foreignObject><iframe src="javascript:alert(1)"></iframe></foreignObject></svg>`,
  `<link rel="stylesheet" href="javascript:alert(1)">`,
  `<meta http-equiv="refresh" content="0;url=javascript:alert(1)">`,
  `<base href="javascript:alert(1)//">`,
  `<style>body{background:url("javascript:alert(1)")}</style>`
].join("");

function assertNoExecutableMarkup(html: string) {
  const lower = html.toLowerCase();
  expect(lower).not.toContain("<script");
  expect(lower).not.toContain("<iframe");
  expect(lower).not.toContain("<object");
  expect(lower).not.toContain("<embed");
  expect(lower).not.toContain("<foreignobject");
  expect(lower).not.toContain("<form");
  expect(lower).not.toContain("<link");
  expect(lower).not.toContain("<meta");
  expect(lower).not.toContain("<base");
  expect(lower).not.toContain("<style");
  expect(lower).not.toContain("<input");
  expect(lower).not.toContain("onerror");
  expect(lower).not.toContain("onload");
  expect(lower).not.toContain("javascript:");
  expect(lower).not.toContain("alert(1)");
  expect(lower).not.toContain("url(");
}

describe("sanitizeScreenHtml", () => {
  it("strips scripts, handlers, javascript URLs, and active CSS", () => {
    const mixed = `<span style="height:1.2em;opacity:0.65">bar</span>${ATTACKS}`;
    const safe = sanitizeScreenHtml(mixed);
    assertNoExecutableMarkup(safe);
    expect(safe).toContain('style="height:1.2em;opacity:0.65"');
    expect(safe).toContain(">bar</span>");
  });

  it("keeps presentational screen markup from renderStatic", () => {
    const screens = [
      renderStatic(<FeedScreen copy={landingZenithEn} />),
      renderStatic(<TrainScreen copy={landingZenithEn} />),
      renderStatic(<WatchScreen copy={landingZenithEn} />),
      renderStatic(<DesktopScreen id="train" copy={landingZenithEn} />)
    ];
    for (const raw of screens) {
      const safe = sanitizeScreenHtml(raw);
      if (raw.includes("zl-screen")) expect(safe).toContain("zl-screen");
      expect((safe.match(/<svg\b/g) ?? []).length).toBe((raw.match(/<svg\b/g) ?? []).length);
      if (raw.includes("viewBox")) expect(safe).toContain("viewBox");
      if (raw.includes("aria-hidden")) expect(safe).toContain("aria-hidden");
      if (raw.includes("stroke-width")) expect(safe).toContain("stroke-width");
      for (const style of raw.match(/style="[^"]*"/g) ?? []) expect(safe).toContain(style);
      assertNoExecutableMarkup(safe);
    }
    const feed = sanitizeScreenHtml(screens[0]);
    expect(feed).toContain('preserveAspectRatio="none"');
    expect(feed).toContain("fill-eos-voltline/10");
    const train = sanitizeScreenHtml(screens[1]);
    expect(train).toContain(landingZenithEn.train.screen.title);
    expect(train).toContain(landingZenithEn.train.screen.workout);
  });
});

describe("device frames", () => {
  it("does not place attacker markup in the phone screen", () => {
    const html = `<p class="ok">Safe</p><span style="height:1.2em">bar</span>${ATTACKS}`;
    const { container } = render(<PhoneFrame label="Product preview" html={html} />);
    const screen = container.querySelector(".zl-phone__screen");
    const expected = document.createElement("div");
    expected.innerHTML = sanitizeScreenHtml(html);
    expect(screen).toBeTruthy();
    expect(screen?.innerHTML).toBe(expected.innerHTML);
    expect(screen?.querySelector("p.ok")?.textContent).toBe("Safe");
    expect(screen?.querySelector("span")?.getAttribute("style")).toBe("height:1.2em");
    assertNoExecutableMarkup(screen?.innerHTML ?? "");
    expect(screen?.querySelector("script")).toBeNull();
    expect(screen?.querySelector("iframe")).toBeNull();
  });

  it("sanitizes watch and desktop frames through the same sink", () => {
    const html = `<b>ok</b>${ATTACKS}`;
    const watch = render(<WatchFrame label="watch" html={html} />);
    const desktop = render(<DesktopFrame label="desktop" html={html} />);
    assertNoExecutableMarkup(watch.container.querySelector(".zl-watch__screen")?.innerHTML ?? "");
    assertNoExecutableMarkup(desktop.container.querySelector(".zl-desktop__screen")?.innerHTML ?? "");
    expect(watch.container.querySelector(".zl-watch__screen b")?.textContent).toBe("ok");
    expect(desktop.container.querySelector(".zl-desktop__screen b")?.textContent).toBe("ok");
  });

  it("renders children when no html string is passed", () => {
    const { getByText } = render(
      <PhoneFrame label="preview">
        <span>Child copy</span>
      </PhoneFrame>
    );
    expect(getByText("Child copy")).toBeTruthy();
  });

  it("keeps a lazy fragment src off the HTML sink", () => {
    const { container } = render(<PhoneFrame label="preview" src="/zenith/screen/en/feed.html" />);
    const screen = container.querySelector(".zl-phone__screen");
    expect(screen?.getAttribute("data-zl-screen-src")).toBe("/zenith/screen/en/feed.html");
    expect(screen?.innerHTML).toBe("");
  });
});
