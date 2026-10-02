import fs from "node:fs";

const lhr = JSON.parse(fs.readFileSync("docs/qa/lighthouse-session6-exp3b.json", "utf8"));
const a = lhr.audits;
const num = (id) => a[id]?.numericValue;
console.log("perf", Math.round((lhr.categories.performance.score ?? 0) * 100));
console.log("LCP", num("largest-contentful-paint"), "FCP", num("first-contentful-paint"));
console.log("render-blocking", num("render-blocking-resources"));
const lcp = a["largest-contentful-paint-element"];
const phases = lcp?.details?.items?.find?.((x) => Array.isArray(x.items)) ?? lcp?.details?.items?.[1];
console.log("phases", JSON.stringify(phases ?? lcp?.details?.items?.[1], null, 0).slice(0, 800));

console.log("\nbootup");
for (const it of a["bootup-time"]?.details?.items?.slice(0, 10) ?? []) {
  console.log(Math.round(it.total), Math.round(it.scripting), String(it.url).replace("http://localhost:3001", ""));
}
console.log("\nmainthread");
for (const it of a["mainthread-work-breakdown"]?.details?.items ?? []) {
  console.log(it.group, Math.round(it.duration));
}
const html = fs.readFileSync("apps/web/.next/server/app/index.html", "utf8");
const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
console.log("\nHTML SCRIPTS", scripts.length);
for (const s of scripts) console.log(s);
const preloads = [...html.matchAll(/rel="preload"[^>]*>/g)].map((m) => m[0].slice(0, 180));
console.log("\nPRELOADS", preloads.length);
for (const p of preloads) console.log(p);
