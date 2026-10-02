import fs from "node:fs";

const lhr = JSON.parse(fs.readFileSync("docs/qa/lighthouse-session6-exp10b.json", "utf8"));
for (const id of ["layout-shifts", "cls-culprits-insight", "cumulative-layout-shift"]) {
  const a = lhr.audits[id];
  console.log("\n====", id, a?.score, a?.displayValue);
  console.log(JSON.stringify(a?.details, null, 2)?.slice(0, 6000));
}
