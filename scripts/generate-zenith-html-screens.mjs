/**
 * Static HTML phone frames for offline pixel iteration against Canva crops.
 * Open in browser at 390×844 and screenshot, then:
 *   node scripts/visual-compare.mjs design/reference/screens/01_FEED.png <shot> design/visual-tests/feed
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../design/screens/html");
fs.mkdirSync(outDir, { recursive: true });

const css = `
:root {
  --floor:#070B14; --volt:#C8FF00; --iris:#6C63FF; --telem:#3CD7FF;
  --glass:rgba(255,255,255,.06); --border:rgba(255,255,255,.10);
  --muted:rgba(255,255,255,.45); --sec:rgba(255,255,255,.70);
  font-family: "Plus Jakarta Sans", system-ui, sans-serif;
}
* { box-sizing:border-box; }
body { margin:0; background:#111; display:flex; gap:24px; padding:24px; flex-wrap:wrap; }
.phone {
  width:390px; height:844px; background:var(--floor); color:#fff;
  border-radius:36px; border:1px solid var(--border); overflow:hidden;
  display:flex; flex-direction:column; position:relative;
}
.content { flex:1; padding:54px 16px 88px; overflow:hidden; }
.title { font-size:22px; font-weight:700; letter-spacing:.04em; text-transform:uppercase; margin:0 0 16px; }
.glass {
  background:var(--glass); border:1px solid var(--border); border-radius:20px;
  padding:16px; margin-bottom:12px;
}
.btn {
  display:flex; align-items:center; justify-content:center; gap:8px;
  height:48px; border-radius:999px; background:var(--volt); color:var(--floor);
  font-weight:700; font-size:14px; text-decoration:none;
}
.dock {
  position:absolute; left:0; right:0; bottom:0; height:68px;
  background:rgba(7,11,20,.85); border-top:1px solid rgba(255,255,255,.1);
  display:flex; align-items:flex-end; justify-content:space-around; padding:0 8px 10px;
}
.tab { font-size:10px; color:rgba(255,255,255,.45); text-align:center; width:64px; }
.tab.active { color:var(--volt); }
.fab {
  position:absolute; left:50%; bottom:28px; transform:translateX(-50%);
  width:64px; height:64px; border-radius:999px; background:var(--volt); color:var(--floor);
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  font-size:9px; font-weight:700; letter-spacing:.16em; box-shadow:0 10px 28px -4px rgba(200,255,0,.45);
  border:4px solid var(--floor);
}
.chip { display:inline-flex; padding:6px 12px; border-radius:999px; background:rgba(255,255,255,.06);
  border:1px solid var(--border); font-size:11px; margin:0 6px 6px 0; }
.chip.on { background:var(--volt); color:var(--floor); border-color:transparent; }
.muted { color:var(--muted); font-size:12px; }
.metric { font-size:28px; font-weight:700; }
`;

const dock = (active) => `
<div class="dock">
  <div class="tab ${active==="feed"?"active":""}">Feed</div>
  <div class="tab ${active==="map"?"active":""}">Map</div>
  <div style="width:72px"></div>
  <div class="tab ${active==="ascend"?"active":""}">Ascend</div>
  <div class="tab ${active==="profile"?"active":""}">Profile</div>
</div>
<div class="fab">▲<span>TRAIN</span></div>
`;

const screens = {
  "01_FEED": `
<div class="phone" data-screen="feed">
  <div class="content">
    <h1 class="title">Feed</h1>
    <div class="glass">
      <div class="muted" style="letter-spacing:.14em;text-transform:uppercase;font-weight:600;margin-bottom:8px">Your next action</div>
      <div style="display:flex;justify-content:space-between;gap:12px">
        <div>
          <div style="font-size:16px;font-weight:700">UNAVAILABLE</div>
          <div class="muted">No session queued — open TRAIN to plan.</div>
        </div>
        <div style="width:40px;height:56px;background:rgba(108,99,255,.25);border-radius:8px"></div>
      </div>
      <a class="btn" style="margin-top:12px" href="#">▶ Start Workout</a>
    </div>
    <div class="glass">
      <div style="font-weight:700;margin-bottom:4px">Social activity</div>
      <div class="muted">Real feed items load when signed in. Strava never appears here.</div>
    </div>
  </div>
  ${dock("feed")}
</div>`,
  "02_MAP": `
<div class="phone" data-screen="map">
  <div class="content" style="padding-top:24px">
    <div style="border-radius:999px;border:1px solid var(--border);background:var(--glass);padding:12px 16px;margin-bottom:12px;color:var(--muted);font-size:13px">Search spots, cities, routes</div>
    <div><span class="chip on">All Sports</span><span class="chip">Run</span><span class="chip">Ride</span><span class="chip">Swim</span></div>
    <div><span class="chip on">All</span><span class="chip">Master</span><span class="chip">Secret</span><span class="chip">Beginner</span></div>
    <div class="glass" style="height:420px;display:flex;align-items:center;justify-content:center;margin-top:8px">
      <div class="muted">MapLibre · UNAVAILABLE spots in view</div>
    </div>
  </div>
  ${dock("map")}
</div>`,
  "03_TRAIN": `
<div class="phone" data-screen="train">
  <div class="content">
    <h1 class="title" style="text-align:center">Train</h1>
    <div class="glass">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div style="font-weight:700">Today's workout</div>
        <span class="chip" style="background:rgba(108,99,255,.3);border:0">Quality</span>
      </div>
      <div class="muted" style="margin:8px 0">UNAVAILABLE — connect plan or coach</div>
      <a class="btn" href="#">▶ Start Workout</a>
    </div>
    <div style="display:flex;gap:12px">
      <div class="glass" style="flex:1"><div class="muted">Readiness</div><div class="metric">MISSING</div></div>
      <div class="glass" style="flex:1"><div class="muted">Recovery</div><div class="metric">MISSING</div></div>
    </div>
  </div>
  ${dock("train")}
</div>`,
  "04_ASCEND": `
<div class="phone" data-screen="ascend">
  <div class="content">
    <h1 class="title">Ascend</h1>
    <div class="muted" style="margin-top:-8px;margin-bottom:16px;letter-spacing:.12em">INTELLIGENCE</div>
    <div class="glass">
      <div class="muted" style="margin-bottom:8px">At a glance</div>
      <div style="display:flex;justify-content:space-between;gap:8px;text-align:center;font-size:11px">
        <div><div class="metric" style="font-size:18px">MISSING</div>Readiness</div>
        <div><div class="metric" style="font-size:18px">MISSING</div>Recovery</div>
        <div><div class="metric" style="font-size:18px">MISSING</div>Sleep</div>
        <div><div class="metric" style="font-size:18px">MISSING</div>Load</div>
      </div>
    </div>
    <div class="glass">
      <div class="muted">AI insight</div>
      <div style="font-size:13px;margin-top:6px">UNAVAILABLE — intelligence needs connected training data.</div>
    </div>
  </div>
  ${dock("ascend")}
</div>`
};

const html = `<!doctype html><html><head><meta charset="utf-8"/><title>Zenith Canva scaffolds</title><style>${css}</style></head><body>
${Object.values(screens).join("\n")}
</body></html>`;

fs.writeFileSync(path.join(outDir, "zenith-phones.html"), html);
for (const [id, body] of Object.entries(screens)) {
  fs.writeFileSync(
    path.join(outDir, `${id}.html`),
    `<!doctype html><html><head><meta charset="utf-8"/><style>${css}</style></head><body style="margin:0;background:var(--floor)">${body}</body></html>`
  );
}
console.log("Wrote", outDir);
