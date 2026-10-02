#!/usr/bin/env node
/**
 * Pixel / perceptual compare for Zenith Canva parity.
 * Usage:
 *   node scripts/visual-compare.mjs <reference.png> <implementation.png> [outDir]
 *        [--regions design/visual-tests/regions.json --screen 01_FEED]
 *
 * Writes: diff.png, overlay.png, report.json
 *
 * Classification (--regions): each screen lists normalized rectangles with a class
 * (DYNAMIC_ASSET = photos / basemap / user data; STATIC_ASSET = fixed art). Pixels outside every
 * DYNAMIC_ASSET rectangle are STRUCTURE (layout, typography, components, color).
 * `pass` then gates on the STRUCTURE mismatch; raw numbers are always reported alongside so
 * photographic variance is classified, never hidden.
 * `screenRects[screen]` (normalized) maps the implementation into the phone SCREEN area of the crop;
 * the device bezel / background outside it is class FRAME (reported, never scored).
 * Exit 0 when the gate passes; 1 otherwise.
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function loadPng() {
  try {
    return require("pngjs").PNG;
  } catch {
    console.error("Missing pngjs. Install with: pnpm add -Dw pngjs");
    process.exit(2);
  }
}

function readPng(filePath, PNG) {
  const buf = fs.readFileSync(filePath);
  return PNG.sync.read(buf);
}

function resizeNearest(src, w, h, PNG) {
  if (src.width === w && src.height === h) return src;
  const out = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = Math.min(src.width - 1, Math.floor((x / w) * src.width));
      const sy = Math.min(src.height - 1, Math.floor((y / h) * src.height));
      const si = (src.width * sy + sx) << 2;
      const di = (w * y + x) << 2;
      out.data[di] = src.data[si];
      out.data[di + 1] = src.data[si + 1];
      out.data[di + 2] = src.data[si + 2];
      out.data[di + 3] = src.data[si + 3];
    }
  }
  return out;
}

function screenRectFor(regionsPath, screenId) {
  if (!regionsPath || !screenId) return null;
  const all = JSON.parse(fs.readFileSync(regionsPath, "utf8"));
  const r = all.screenRects?.[screenId];
  return Array.isArray(r) && r.length === 4 ? r : null;
}

/** Place the implementation inside the screen rect; outside it, copy the reference (FRAME = zero diff). */
function mapIntoScreen(ref, impl, rect, PNG) {
  const w = ref.width;
  const h = ref.height;
  const x0 = Math.round(rect[0] * w);
  const y0 = Math.round(rect[1] * h);
  const x1 = Math.round(rect[2] * w);
  const y1 = Math.round(rect[3] * h);
  const scaled = resizeNearest(impl, Math.max(1, x1 - x0), Math.max(1, y1 - y0), PNG);
  const out = new PNG({ width: w, height: h });
  ref.data.copy(out.data);
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const si = (scaled.width * (y - y0) + (x - x0)) << 2;
      const di = (w * y + x) << 2;
      out.data[di] = scaled.data[si];
      out.data[di + 1] = scaled.data[si + 1];
      out.data[di + 2] = scaled.data[si + 2];
      out.data[di + 3] = 255;
    }
  }
  return { mapped: out, px: [x0, y0, x1, y1] };
}

function regionMaskFor(regionsPath, screenId, w, h) {
  if (!regionsPath || !screenId) return null;
  const all = JSON.parse(fs.readFileSync(regionsPath, "utf8"));
  const list = all.screens?.[screenId] ?? [];
  const cls = new Array(w * h).fill("STRUCTURE");
  const sr = all.screenRects?.[screenId];
  if (Array.isArray(sr) && sr.length === 4) {
    const [sx0, sy0, sx1, sy1] = [Math.round(sr[0] * w), Math.round(sr[1] * h), Math.round(sr[2] * w), Math.round(sr[3] * h)];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (x < sx0 || x >= sx1 || y < sy0 || y >= sy1) cls[y * w + x] = "FRAME";
      }
    }
  }
  for (const r of list) {
    const [x0, y0, x1, y1] = r.rect;
    for (let y = Math.floor(y0 * h); y < Math.min(h, Math.ceil(y1 * h)); y++) {
      for (let x = Math.floor(x0 * w); x < Math.min(w, Math.ceil(x1 * w)); x++) {
        cls[y * w + x] = r.class;
      }
    }
  }
  return { cls, list };
}

function compare(ref, impl, PNG, mask) {
  const w = ref.width;
  const h = ref.height;
  const a = ref;
  const b = resizeNearest(impl, w, h, PNG);
  const diff = new PNG({ width: w, height: h });
  const overlay = new PNG({ width: w, height: h });
  let sum = 0;
  let mismatched = 0;
  const byClass = {};
  const threshold = 28; // per-channel mean gate for "material" pixel

  for (let i = 0; i < w * h; i++) {
    const o = i << 2;
    const dr = Math.abs(a.data[o] - b.data[o]);
    const dg = Math.abs(a.data[o + 1] - b.data[o + 1]);
    const db = Math.abs(a.data[o + 2] - b.data[o + 2]);
    const mean = (dr + dg + db) / 3;
    sum += mean;
    const hot = mean > threshold;
    if (hot) mismatched++;
    if (mask) {
      const c = mask.cls[i];
      const bucket = (byClass[c] ??= { pixels: 0, mismatched: 0, sum: 0 });
      bucket.pixels++;
      bucket.sum += mean;
      if (hot) bucket.mismatched++;
    }
    diff.data[o] = hot ? 255 : 0;
    diff.data[o + 1] = 0;
    diff.data[o + 2] = hot ? 80 : 0;
    diff.data[o + 3] = 255;
    // overlay: 50/50 blend + red tint on mismatch
    overlay.data[o] = hot ? 255 : Math.round((a.data[o] + b.data[o]) / 2);
    overlay.data[o + 1] = hot ? Math.round(b.data[o + 1] * 0.35) : Math.round((a.data[o + 1] + b.data[o + 1]) / 2);
    overlay.data[o + 2] = hot ? Math.round(b.data[o + 2] * 0.35) : Math.round((a.data[o + 2] + b.data[o + 2]) / 2);
    overlay.data[o + 3] = 255;
  }

  const pixelCount = w * h;
  return {
    width: w,
    height: h,
    meanAbsDiff: sum / pixelCount,
    mismatchRatio: mismatched / pixelCount,
    mismatchedPixels: mismatched,
    classes: Object.fromEntries(
      Object.entries(byClass).map(([k, v]) => [
        k,
        {
          pixelShare: Number((v.pixels / pixelCount).toFixed(4)),
          meanAbsDiff: Number((v.sum / v.pixels).toFixed(4)),
          mismatchRatio: Number((v.mismatched / v.pixels).toFixed(6))
        }
      ])
    ),
    diff,
    overlay,
  };
}

function main() {
  const argv = process.argv.slice(2);
  const take = (name) => {
    const i = argv.indexOf(name);
    if (i === -1) return null;
    const v = argv[i + 1];
    argv.splice(i, 2);
    return v;
  };
  const regionsArg = take("--regions");
  const screenArg = take("--screen");
  const [refArg, implArg, outArg] = argv;
  if (!refArg || !implArg) {
    console.error("Usage: node scripts/visual-compare.mjs <reference.png> <implementation.png> [outDir]");
    process.exit(2);
  }
  const PNG = loadPng();
  const refPath = path.resolve(refArg);
  const implPath = path.resolve(implArg);
  const outDir = path.resolve(outArg || path.join(root, "design/visual-tests/latest"));
  fs.mkdirSync(outDir, { recursive: true });

  const ref = readPng(refPath, PNG);
  const impl = readPng(implPath, PNG);
  const regionsPath = regionsArg ? path.resolve(regionsArg) : null;
  const mask = regionMaskFor(regionsPath, screenArg, ref.width, ref.height);
  const rect = screenRectFor(regionsPath, screenArg);
  const mappedImpl = rect ? mapIntoScreen(ref, impl, rect, PNG).mapped : impl;
  const result = compare(ref, mappedImpl, PNG, mask);

  fs.writeFileSync(path.join(outDir, "diff.png"), PNG.sync.write(result.diff));
  fs.writeFileSync(path.join(outDir, "overlay.png"), PNG.sync.write(result.overlay));
  const report = {
    reference: refPath,
    implementation: implPath,
    width: result.width,
    height: result.height,
    meanAbsDiff: Number(result.meanAbsDiff.toFixed(4)),
    mismatchRatio: Number(result.mismatchRatio.toFixed(6)),
    mismatchedPixels: result.mismatchedPixels,
    passMeanThreshold: 18,
    passMismatchThreshold: 0.12,
    rawPass: result.meanAbsDiff <= 18 && result.mismatchRatio <= 0.12,
    ...(mask
      ? {
          screen: screenArg,
          classes: result.classes,
          dynamicAssetVariance: result.classes.DYNAMIC_ASSET ?? null,
          screenRect: rect,
          gate: "STRUCTURE mismatchRatio <= 0.12 (DYNAMIC_ASSET classified separately; FRAME = device bezel, not scored)"
        }
      : {}),
    pass: mask
      ? (result.classes.STRUCTURE?.mismatchRatio ?? 1) <= 0.12
      : result.meanAbsDiff <= 18 && result.mismatchRatio <= 0.12,
    generatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.pass ? 0 : 1);
}

main();
