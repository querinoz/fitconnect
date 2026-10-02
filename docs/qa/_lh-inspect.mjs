import fs from "node:fs";

const html = fs.readFileSync("apps/web/.next/server/app/index.html", "utf8");
const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
const preloads = [...html.matchAll(/<link rel="preload"[^>]*>/g)].map((m) => m[0].slice(0, 260));
console.log("SCRIPT COUNT", scripts.length);
for (const s of scripts) console.log(s);
console.log("\nPRELOAD COUNT", preloads.length);
for (const p of preloads) console.log(p);

const lhr = JSON.parse(fs.readFileSync("docs/qa/lighthouse-session6-baseline.json", "utf8"));
const reqs = lhr.audits["network-requests"].details.items.filter(
  (i) => i.resourceType === "Script" || String(i.mimeType || "").includes("javascript")
);
console.log("\nLHR SCRIPTS", reqs.length);
for (const r of reqs) {
  console.log(
    `${(r.transferSize / 1024).toFixed(1)}KiB xfer ${(r.resourceSize / 1024).toFixed(1)}KiB raw ${r.url.replace("http://localhost:3001", "")} ${r.isLinkPreload ? "PRELOAD" : ""}`
  );
}
