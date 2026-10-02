import type { Metadata } from "next";
import { SUPPORTED_LANGS, dict, type Lang } from "@/lib/i18n";

/**
 * Site metadata per language. The root layout exports it statically for DEFAULT_LANG; the landing
 * (`/`, prerendered per language under /landing/<lang>) exports it per language at build time, so
 * every tag still lands in <head> (no request-time generateMetadata — see app/layout.tsx).
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ?? "https://fitconnect-phi.vercel.app";

const LOCALE_MAP: Record<string, string> = {
  en: "en_US",
  pt: "pt_PT",
  es: "es_ES",
  fr: "fr_FR",
  de: "de_DE",
  it: "it_IT"
};

export function buildMetadata(lang: Lang): Metadata {
  const meta = dict[lang].meta;
  const langAlternates = Object.fromEntries(
    SUPPORTED_LANGS.map((code) => [code, `${SITE_URL}?lang=${code}`])
  ) as Record<string, string>;

  return {
    title: meta.title,
    description: meta.description,
    metadataBase: new URL(SITE_URL),
    applicationName: "FitConnect",
    manifest: "/app.webmanifest",
    appleWebApp: {
      capable: true,
      title: "FitConnect",
      statusBarStyle: "black-translucent"
    },
    icons: {
      icon: [
        { url: "/brand/fitconnect-logo-256.png", sizes: "256x256", type: "image/png" },
        { url: "/favicon.svg", type: "image/svg+xml" }
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }]
    },
    openGraph: {
      title: meta.ogTitle,
      description: meta.ogDescription,
      type: "website",
      url: SITE_URL,
      locale: LOCALE_MAP[lang] ?? "en_US",
      images: [{ url: "/brand/fitconnect-logo-512.png", width: 512, height: 512, alt: "FitConnect" }]
    },
    twitter: {
      card: "summary_large_image",
      title: meta.ogTitle,
      description: meta.twitterDescription,
      images: ["/brand/fitconnect-logo-512.png"]
    },
    alternates: {
      canonical: SITE_URL,
      languages: {
        ...langAlternates,
        "x-default": SITE_URL
      }
    },
    robots: { index: true, follow: true }
  };
}
