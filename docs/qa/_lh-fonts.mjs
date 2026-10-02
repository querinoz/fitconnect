import fs from "node:fs";
const lhr = JSON.parse(fs.readFileSync("docs/qa/lighthouse-session6-exp5.json", "utf8"));
const reqs = lhr.audits["network-requests"].details.items;
for (const r of reqs) {
  const t = r.resourceType;
  if (t === "Font" || t === "Stylesheet" || t === "Document" || String(r.url).includes("font")) {
    console.log(
      t,
      `${Math.round(r.networkEndTime - r.networkRequestTime)}ms`,
      `${(r.transferSize / 1024).toFixed(1)}KiB`,
      r.url.replace("http://localhost:3001", "").slice(0, 140)
    );
  }
}
console.log("\nblocking", lhr.audits["render-blocking-resources"]?.details?.items);
