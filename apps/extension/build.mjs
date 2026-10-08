// Builds the unpacked extension into dist/ (or dist-dev/ with --dev) and optionally a zip.
// --dev adds http://localhost:3002 to host_permissions; the release build only talks to production.
import { build } from "esbuild";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { deflateRawSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const dev = process.argv.includes("--dev");
const zip = process.argv.includes("--zip");
const out = join(root, dev ? "dist-dev" : "dist");

export const DEV_HOST = "http://localhost:3002/*";

export function buildManifest(base, isDev) {
  const m = structuredClone(base);
  if (isDev) {
    m.host_permissions = [...m.host_permissions, DEV_HOST];
    m.name = "FitConnect (dev)";
  }
  return m;
}

async function run() {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  await build({
    entryPoints: ["popup", "options", "background"].map((n) => join(root, "src", `${n}.ts`)),
    outdir: out,
    bundle: true,
    format: "esm",
    target: "chrome116",
    minify: !dev,
    sourcemap: dev ? "inline" : false,
    define: { __DEV_BUILD__: JSON.stringify(dev) },
    logLevel: "info"
  });
  for (const f of ["popup.html", "options.html", "styles.css"]) cpSync(join(root, "src", f), join(out, f));
  cpSync(join(root, "src", "_locales"), join(out, "_locales"), { recursive: true });
  cpSync(join(root, "public"), out, { recursive: true });
  const base = JSON.parse(readFileSync(join(root, "src", "manifest.base.json"), "utf8"));
  writeFileSync(join(out, "manifest.json"), JSON.stringify(buildManifest(base, dev), null, 2));
  if (zip) {
    const name = `fitconnect-extension-${base.version}${dev ? "-dev" : ""}.zip`;
    writeFileSync(join(root, name), makeZip(out));
    console.log(`zip: ${join(root, name)}`);
  }
  console.log(`built: ${out}`);
}

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Minimal deflate zip writer (no extra dependency). */
export function makeZip(dir) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const file of walk(dir).sort()) {
    const name = Buffer.from(relative(dir, file).split("\\").join("/"));
    const data = readFileSync(file);
    const comp = deflateRawSync(data);
    const crc = crc32(data);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(8, 8);
    lh.writeUInt32LE(0, 10); lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(data.length, 22);
    lh.writeUInt16LE(name.length, 26); lh.writeUInt16LE(0, 28);
    locals.push(lh, name, comp);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(8, 10);
    ch.writeUInt32LE(0, 12); ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(data.length, 24);
    ch.writeUInt16LE(name.length, 28); ch.writeUInt32LE(offset, 42);
    centrals.push(ch, name);
    offset += lh.length + name.length + comp.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  const count = centrals.length / 2;
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(count, 8); end.writeUInt16LE(count, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  run().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
