import type { Lang } from "@/lib/i18n/types";
import { serializeForInlineScript } from "@/lib/security/inline-script-json";
import { ZenithLanding } from "./zenith-landing";

/**
 * The landing document body for one language: structured data (what is true today — no offer
 * price, billing is not live), the document language, and the Zenith experience.
 */
export function LandingPage({ lang }: { lang: Lang }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "FitConnect",
    applicationCategory: "HealthApplication",
    operatingSystem: "Web, Android",
    inLanguage: lang,
    description:
      "One app for the whole athlete: training, recovery, nutrition and the places you train, connected into one next move."
  };
  return (
    <>
      {/* The root layout is shared and static; this page knows its language, so it corrects <html lang> before paint. */}
      <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${serializeForInlineScript(lang)};` }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeForInlineScript(jsonLd) }} />
      <ZenithLanding lang={lang} />
    </>
  );
}
