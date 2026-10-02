import { COLOR_TOKENS } from "@fitconnect/design-tokens";
import { SCENE_ART_IDS, SceneArt, type SceneArtId } from "@/components/landing/zenith/scene-art";
import { renderStatic } from "@/lib/landing/static-markup";

/**
 * Sport scene art as standalone SVG files (`/zenith/scene/<id>.svg`), prerendered at build time.
 * The landing's World filmstrip and the scene stage load these as images, so the art costs one
 * cached request instead of hundreds of DOM nodes. Colours come from the design tokens: an SVG
 * image cannot read the page's CSS variables, so the file carries its own copy of them.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SCENE_ART_IDS.map((id) => ({ file: `${id}.svg` }));
}

const TOKENS: Record<string, string> = {
  "--eos-floor": COLOR_TOKENS.floor,
  "--eos-voltline": COLOR_TOKENS.voltline,
  "--eos-voltline-glow": COLOR_TOKENS.voltlineGlow,
  "--eos-telemetry": COLOR_TOKENS.telemetry,
  "--eos-connect": COLOR_TOKENS.connect,
  "--eos-recovery": COLOR_TOKENS.recovery,
  "--eos-iris": COLOR_TOKENS.iris,
  "--eos-iris-soft": COLOR_TOKENS.irisSoft
};

const STYLE = [
  `svg{${Object.entries(TOKENS)
    .map(([k, v]) => `${k}:${v}`)
    .join(";")}}`,
  ".zl-stop-accent{stop-color:var(--zl-scene-accent)}",
  ".zl-stop-telemetry{stop-color:var(--eos-telemetry)}",
  ".zl-stop-floor{stop-color:var(--eos-floor)}",
  ".zl-fill-floor{fill:var(--eos-floor)}",
  ".zl-stroke-accent{stroke:var(--zl-scene-accent)}",
  ".zl-trace-head{fill:var(--zl-scene-accent)}",
  ".zl-trace-halo{fill:none;stroke:var(--zl-scene-accent);stroke-opacity:.35}"
].join("");

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const id = file.replace(/\.svg$/, "") as SceneArtId;
  if (!SCENE_ART_IDS.includes(id)) return new Response("Not found", { status: 404 });
  const svg = renderStatic(SceneArt({ id, uid: `s-${id}` }))
    .replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" `)
    .replace(/(<svg[^>]*>)/, `$1<style>${STYLE}</style>`);
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800"
    }
  });
}
