import fs from "node:fs";

const html = fs.readFileSync("apps/web/.next/server/app/index.html", "utf8");
const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
const css = [...html.matchAll(/<link[^>]*href="([^"]+\.css)"[^>]*>/g)].map((m) => m[0]);
console.log("SCRIPT COUNT", scripts.length);
for (const s of scripts) console.log(s);
console.log("\nCSS LINKS", css.length);
for (const c of css) console.log(c.slice(0, 280));

const chunk = fs.readFileSync("apps/web/.next/static/chunks/443-719ec4192f996430.js", "utf8");
const other = fs.readFileSync("apps/web/.next/static/chunks/1162c183-01e4559f806c427e.js", "utf8");
function sniff(name, src) {
  const keys = [
    "firebase",
    "posthog",
    "convex",
    "framer",
    "motion",
    "gsap",
    "lenis",
    "lucide",
    "recharts",
    "maplibre",
    "dompurify",
    "fflate",
    "preact",
    "date-fns",
    "zod",
    "opentelemetry",
    "sentry",
    "stripe",
    "livekit",
    "i18n",
    "AnimatePresence",
    "signup",
    "signin"
  ];
  console.log("\nSNIFF", name, "bytes", src.length);
  for (const k of keys) {
    if (src.toLowerCase().includes(k.toLowerCase())) console.log("  has", k);
  }
  console.log("  head", src.slice(0, 180));
}
sniff("443", chunk);
sniff("1162c183", other);

for (const f of ["exp9a", "exp9b"]) {
  const lhr = JSON.parse(fs.readFileSync(`docs/qa/lighthouse-session6-${f}.json`, "utf8"));
  console.log("\n====", f, "CLS", lhr.audits["cumulative-layout-shift"]?.numericValue);
  const items = lhr.audits["layout-shift-elements"]?.details?.items;
  console.log("shift items", items);
  const trace = lhr.audits["non-composited-animations"]?.details?.items;
  console.log("non-composited", (trace || []).slice(0, 3));
}
