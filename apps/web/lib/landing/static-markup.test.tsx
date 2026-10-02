import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MapArt } from "@/components/landing/zenith/map-art";
import { AscendScreen, DesktopScreen, FeedScreen, NutritionScreen, ProductScreen, TrainScreen, WatchScreen } from "@/components/landing/zenith/product-screens";
import { SCENE_ART_IDS, SceneArt } from "@/components/landing/zenith/scene-art";
import { landingZenithEn } from "./copy-en";
import { landingZenithFr } from "./copy-fr";
import { renderStatic } from "./static-markup";

/** React escapes `'` as an entity; both spellings are the same HTML. */
const norm = (html: string) => html.replace(/&#x27;/g, "'");

describe("renderStatic — identical markup to React's own server renderer", () => {
  it("scene art (every sport)", () => {
    for (const id of SCENE_ART_IDS) {
      for (const animated of [false, true]) {
        const el = <SceneArt id={id} uid={`t-${id}`} animated={animated} />;
        expect(renderStatic(el), id).toBe(norm(renderToStaticMarkup(el)));
      }
    }
  });

  it("map art, including compact and filtered variants", () => {
    for (const el of [<MapArt key="a" uid="m1" />, <MapArt key="b" uid="m2" compact filter="secret" />, <MapArt key="c" uid="m3" showRoute={false} />]) {
      expect(renderStatic(el)).toBe(norm(renderToStaticMarkup(el)));
    }
  });

  it("every product screen preview, in two locales (lucide icons included)", () => {
    for (const copy of [landingZenithEn, landingZenithFr]) {
      const els = [
        <FeedScreen key="f" copy={copy} />,
        <TrainScreen key="t" copy={copy} />,
        <AscendScreen key="a" copy={copy} />,
        <NutritionScreen key="n" copy={copy} />,
        <WatchScreen key="w" copy={copy} />,
        ...(["feed", "map", "train", "ascend", "nutrition"] as const).flatMap((id) => [
          <ProductScreen key={`p-${id}`} id={id} copy={copy} />,
          <DesktopScreen key={`d-${id}`} id={id} copy={copy} />
        ])
      ];
      for (const el of els) expect(renderStatic(el)).toBe(norm(renderToStaticMarkup(el)));
    }
  });

  it("escapes text and attributes", () => {
    expect(renderStatic(<p title={'a"b<c'}>{"<script>&"}</p>)).toBe('<p title="a&quot;b&lt;c">&lt;script&gt;&amp;</p>');
  });
});
