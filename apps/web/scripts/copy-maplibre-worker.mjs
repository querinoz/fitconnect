/**
 * Copy MapLibre's worker and the shared module it imports into
 * public/vendor/maplibre/<version>/ so `setWorkerUrl` can load them
 * same-origin under Next webpack.
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkgPath = require.resolve("maplibre-gl/package.json");
const { version } = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
const dist = path.join(path.dirname(pkgPath), "dist");
const dest = path.join(webRoot, "public", "vendor", "maplibre", version);

const workerUrl = `/vendor/maplibre/${version}/maplibre-gl-worker.mjs`;
const setupPath = path.join(webRoot, "lib", "maps", "maplibre-setup.ts");
const setup = fs.readFileSync(setupPath, "utf8");
if (!setup.includes(`export const MAPLIBRE_WORKER_URL = "${workerUrl}";`)) {
  console.error(`maplibre-setup.ts MAPLIBRE_WORKER_URL must be "${workerUrl}" (installed maplibre-gl@${version})`);
  process.exit(1);
}

fs.mkdirSync(dest, { recursive: true });
for (const name of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) {
  const from = path.join(dist, name);
  const to = path.join(dest, name);
  fs.copyFileSync(from, to);
}

console.log(`maplibre worker ${version} -> ${path.relative(webRoot, dest)}`);
