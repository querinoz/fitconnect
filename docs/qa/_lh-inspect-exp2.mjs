import fs from "node:fs";

const lhr = JSON.parse(fs.readFileSync("docs/qa/lighthouse-session6-exp2.json", "utf8"));
const a = lhr.audits;
const num = (id) => a[id]?.numericValue;
console.log("perf", Math.round((lhr.categories.performance.score ?? 0) * 100));
console.log("LCP", num("largest-contentful-paint"));
console.log("FCP", num("first-contentful-paint"));
console.log("TBT", num("total-blocking-time"));
console.log("render-blocking", num("render-blocking-resources"));
const lcp = a["largest-contentful-paint-element"];
console.log("LCP details", JSON.stringify(lcp?.details?.items?.slice?.(0, 2) ?? lcp?.details, null, 0).slice(0, 2000));

console.log("\nbootup");
for (const it of a["bootup-time"]?.details?.items?.slice(0, 12) ?? []) {
  console.log(Math.round(it.total), Math.round(it.scripting), String(it.url).replace("http://localhost:3001", ""));
}
console.log("\nmainthread");
for (const it of a["mainthread-work-breakdown"]?.details?.items ?? []) {
  console.log(it.group, Math.round(it.duration));
}
const reqs = a["network-requests"].details.items.filter((i) => i.resourceType === "Script");
console.log("\nSCRIPTS", reqs.length);
for (const r of reqs) {
  console.log(
    `${(r.transferSize / 1024).toFixed(1)}KiB ${r.url.replace("http://localhost:3001", "")} ${r.isLinkPreload ? "PRELOAD" : ""}`
  );
}
console.log("\nhtml scripts");
const html = fs.readFileSync("apps/web/.next/server/app/index.html", "utf8");
const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
console.log("count", scripts.length);
for (const s of scripts) console.log(s);
