import { DesktopScreen, ProductScreen, WatchScreen } from "@/components/landing/zenith/product-screens";
import { SUPPORTED_LANGS, type Lang } from "@/lib/i18n/types";
import { getLandingCopy } from "@/lib/landing/copy";
import type { LandingScreenId } from "@/lib/landing/copy-types";
import { isScreenFragment, SCREEN_FRAGMENTS } from "@/lib/landing/screen-fragments";
import { renderStatic } from "@/lib/landing/static-markup";

/**
 * Product-preview screens as static HTML fragments, one per language, prerendered at build time
 * (lib/landing/screen-fragments.ts). Same markup React would render — see static-markup.test.tsx.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SUPPORTED_LANGS.flatMap((lang) => SCREEN_FRAGMENTS.map((id) => ({ lang, file: `${id}.html` })));
}

export async function GET(_req: Request, { params }: { params: Promise<{ lang: string; file: string }> }) {
  const { lang, file } = await params;
  const id = file.replace(/\.html$/, "");
  if (!(SUPPORTED_LANGS as string[]).includes(lang) || !isScreenFragment(id)) return new Response("Not found", { status: 404 });
  const copy = getLandingCopy(lang as Lang);
  const html =
    id === "watch"
      ? renderStatic(WatchScreen({ copy }))
      : id.startsWith("desktop-")
        ? renderStatic(DesktopScreen({ id: id.slice("desktop-".length) as LandingScreenId, copy }))
        : renderStatic(ProductScreen({ id: id as LandingScreenId, copy }));
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "X-Robots-Tag": "noindex"
    }
  });
}
