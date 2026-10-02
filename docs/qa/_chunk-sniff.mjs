import fs from "node:fs";
import path from "node:path";

const files = [
  "apps/web/.next/static/chunks/1054-c165f091bda1db5f.js",
  "apps/web/.next/static/chunks/262-e931e691b6cc677a.js",
  "apps/web/.next/static/chunks/app/page-77912c8388e74a90.js",
  "apps/web/.next/static/chunks/149-d0cf31f79f28e846.js",
  "apps/web/.next/static/chunks/6308-ff9c7af8ac62870d.js",
  "apps/web/.next/static/chunks/e809d3ec-d3bef8ef081b6950.js",
  "apps/web/.next/static/chunks/1162c183-01e4559f806c427e.js",
  "apps/web/.next/static/chunks/2999.47de553f59ee20fa.js",
  "apps/web/.next/static/chunks/app/layout-c1c7be0fc70dd72d.js"
];

const needles = [
  "Pricing",
  "Faqs",
  "HeroElite",
  "LandingPageContent",
  "TrustStrip",
  "ScrollStory",
  "MapHero",
  "SportsHub",
  "CoachReel",
  "FeatureManifesto",
  "CinematicBreak",
  "FinalCta",
  "ScienceAndTech",
  "SocialProof",
  "DownloadSection",
  "Lenis",
  "ScrollTrigger",
  "firebase",
  "posthog",
  "Convex",
  "framer-motion",
  "motion/react",
  "lucide-react",
  "gsap",
  "SplitText",
  "maplibre",
  "recharts",
  "zod",
  "date-fns",
  "dompurify",
  "LiveDemo",
  "useLiveDemoTelemetry",
  "LandingOsNav",
  "HeroGate",
  "AppIntroSplash",
  "AuthStore",
  "analytics"
];

for (const f of files) {
  if (!fs.existsSync(f)) {
    console.log("MISSING", f);
    continue;
  }
  const buf = fs.readFileSync(f, "utf8");
  const hits = needles.filter((n) => buf.includes(n));
  console.log("\n==", path.basename(f), (buf.length / 1024).toFixed(1), "KiB");
  console.log(hits.join(", "));
}
