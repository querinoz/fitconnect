import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Syne } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { ModalSlot } from "@/components/shell/modal-slot";
import { DEFAULT_LANG } from "@/lib/i18n";
import { introBootstrapScript } from "@/lib/motion/startup-gates";
import { buildMetadata } from "@/lib/seo/site-metadata";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
  weight: ["400", "500", "600", "700"]
});

// swap, not optional: the landing's LCP is the Syne headline. With `optional` it stays invisible for the
// block period and first paints after hydration JS; with `swap` it paints at first paint in the
// metric-matched fallback (adjustFontFallback) and Syne replaces it without layout shift.
const display = Syne({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  preload: true,
  adjustFontFallback: true,
  weight: ["600", "700", "800"]
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
  weight: ["400", "500", "700"]
});

/**
 * Static metadata — do not await cookies()/headers() here.
 * Async generateMetadata streams these tags after </head>, which is what put
 * description/canonical/OG into <body> and failed the SEO gate.
 */
export const metadata: Metadata = buildMetadata(DEFAULT_LANG);

export const viewport: Viewport = {
  themeColor: [{ color: "#070B14" }],
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({
  children,
  modal
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <html
      lang={DEFAULT_LANG}
      className={`${sans.variable} ${display.variable} ${mono.variable} dark`}
      suppressHydrationWarning
    >
      {/*
        NO MANUAL <head> HERE -- ON PURPOSE.

        This layout used to render its own <head> wrapping the two inline scripts below.
        In the App Router that breaks the Metadata API: Next streams the tags from
        generateMetadata() into the document, and when a hand-written <head> closes the
        element first, every one of those tags is emitted AFTER </head> and lands inside
        <body>.

        Measured on the live deployment 2026-09-12: </head> closed at character 3,358 and
        <meta name="description"> appeared at character 89,611 -- along with the canonical
        link, robots, the web manifest, all seven hreflang alternates, and the whole
        Open Graph and Twitter card block. 28 tags, all outside <head>.

        Consequences beyond a score: Lighthouse reported "Document does not have a meta
        description" (SEO 91), and any crawler or social unfurler that only parses <head>
        -- which is most of them -- saw no description, no canonical and no OG image.

        Moving these two scripts to the top of <body> fixes it. Both only touch
        document.documentElement, and as the first children of <body> they still execute
        before any content paints, so there is no flash of unstyled motion.

        Verified: serving the page with these tags relocated into <head> takes Lighthouse
        SEO from 91 to 100, with meta-description the only audit that changed.
      */}
      <body className="min-h-dvh w-full max-w-[100vw] overflow-x-clip antialiased font-sans">
        {process.env.NODE_ENV === "development" ? (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){try{if(!("serviceWorker"in navigator))return;navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.unregister()})});if("caches"in window){caches.keys().then(function(k){k.forEach(function(n){caches.delete(n)})})}}catch(e){}})();`
            }}
          />
        ) : null}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var langs=['en','pt','es','fr','de','it'];var l=localStorage.getItem('fitconnect.lang');if(l&&langs.indexOf(l)>=0){document.documentElement.lang=l;}var m=localStorage.getItem('fitconnect:motion');var os=window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(m==='reduced'){document.documentElement.dataset.motion='reduced';}else if(m==='full'){document.documentElement.dataset.motion='full';}else if(os){document.documentElement.dataset.motion='reduced';}document.documentElement.dataset.colorMode='dark';}catch(e){}})();`
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: introBootstrapScript() }} />
        {/* The skip link lives in the app language shell (components/app-language-shell.tsx); the landing has its own. */}
        <Providers initialLang={DEFAULT_LANG}>
          {children}
          <ModalSlot>{modal}</ModalSlot>
        </Providers>
      </body>
    </html>
  );
}
