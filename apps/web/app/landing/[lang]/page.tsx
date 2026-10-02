import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LandingPage } from "@/components/landing/zenith/landing-page";
import { SUPPORTED_LANGS, type Lang } from "@/lib/i18n/types";
import { buildMetadata } from "@/lib/seo/site-metadata";

/**
 * `/` in every language. middleware.ts rewrites `/` here from the `fitconnect.lang` cookie (or
 * `?lang=`, then Accept-Language), so each language is a static, CDN-cached page rendered on the
 * server — no landing copy in the client bundle and no language flash after hydration.
 * Direct visits to /landing/<lang> redirect to `/?lang=<lang>` (the URL people and crawlers see).
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return SUPPORTED_LANGS.map((lang) => ({ lang }));
}

function asLang(value: string): Lang {
  if (!(SUPPORTED_LANGS as string[]).includes(value)) notFound();
  return value as Lang;
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return buildMetadata(asLang(lang));
}

export default async function LocalizedLanding({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <LandingPage lang={asLang(lang)} />;
}
