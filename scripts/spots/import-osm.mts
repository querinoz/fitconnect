#!/usr/bin/env -S npx tsx
/**
 * FitConnect sports-spot importer (OpenStreetMap via bounded Overpass tiles).
 *
 *   npx tsx scripts/spots/import-osm.mts --region pt-lisboa --mode dry-run
 *   npx tsx scripts/spots/import-osm.mts --region pt-lisboa --mode apply --target pglite --pglite-dir .local/spots-db
 *   npx tsx scripts/spots/import-osm.mts --region pt-lisboa --mode apply --target postgres   # SPOTS_IMPORT_DATABASE_URL, localhost only
 *   npx tsx scripts/spots/import-osm.mts --region pt-all --mode apply --target pglite --elements-file .local/portugal-elements.json  # Geofabrik extract
 *
 * Safety: refuses any non-local Postgres host. Never prints connection strings or secrets.
 * Overpass: one bounded query per tile, pause between tiles, backoff on 429/5xx. Not for
 * planet-scale sweeps: use Geofabrik extracts for that (see docs/map/SPOT_IMPORT_RUNBOOK.md).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runRegionImport, type CheckpointStore, type RegionCheckpoint } from "../../apps/web/lib/spots/import/importer";
import { IMPORT_REGIONS, findRegion } from "../../apps/web/lib/spots/import/regions";
import type { SqlRunner } from "../../apps/web/lib/spots/import/spot-writer";
import type { FetchLike } from "../../apps/web/lib/spots/import/overpass";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
function args(name: string): string[] {
  const out: string[] = [];
  process.argv.forEach((a, i) => {
    if (a === `--${name}` && process.argv[i + 1]) out.push(process.argv[i + 1]);
  });
  return out;
}
const flag = (name: string) => process.argv.includes(`--${name}`);

const mode = (arg("mode") ?? "dry-run") === "apply" ? "APPLY" : "DRY_RUN";
const target = arg("target") ?? "none";
const outDir = path.resolve(arg("out") ?? path.join(root, ".local/spots-import"));
const cacheDir = path.join(outDir, "tiles");
fs.mkdirSync(cacheDir, { recursive: true });

let regionKeys = args("region");
if (regionKeys.includes("pt-all")) regionKeys = IMPORT_REGIONS.filter((r) => r.country === "PT").map((r) => r.key);
if (regionKeys.length === 0) {
  console.error(`--region required. Known: ${IMPORT_REGIONS.map((r) => r.key).join(", ")}, pt-all`);
  process.exit(2);
}

async function openDb(): Promise<{ run: SqlRunner; close: () => Promise<void> } | null> {
  if (target === "none") return null;
  if (target === "pglite") {
    const { PGlite } = await import("@electric-sql/pglite");
    const dir = path.resolve(arg("pglite-dir") ?? path.join(root, ".local/spots-db"));
    const fresh = !fs.existsSync(dir);
    const db = new PGlite(dir);
    if (fresh) {
      const chain = fs.readFileSync(path.join(root, "scripts/db-migration-chain-check.mjs"), "utf8");
      const prelude = chain.split("const PRELUDE = `")[1].split("`;")[0];
      await db.exec(prelude);
      const mdir = path.join(root, "supabase/migrations");
      for (const f of fs.readdirSync(mdir).filter((x) => /^\d{3}_.*\.sql$/.test(x)).sort()) {
        await db.exec(fs.readFileSync(path.join(mdir, f), "utf8"));
      }
      console.log(`pglite: replayed migrations into a new local database`);
    }
    return {
      run: async (sql, params) => {
        const r = await db.query(sql, params as never[]);
        return { rows: r.rows as Record<string, unknown>[] };
      },
      close: () => db.close()
    };
  }
  if (target === "postgres") {
    const url = process.env.SPOTS_IMPORT_DATABASE_URL;
    if (!url) throw new Error("SPOTS_IMPORT_DATABASE_URL is MISSING");
    const host = new URL(url).hostname;
    if (!["localhost", "127.0.0.1", "::1"].includes(host) && !flag("i-know-this-is-not-local")) {
      throw new Error("refusing a non-local database host (hosted/production writes are not allowed from this tool)");
    }
    const pg = await import("pg");
    const client = new pg.default.Client({ connectionString: url });
    await client.connect();
    return {
      run: async (sql, params) => {
        const r = await client.query(sql, params as unknown[]);
        return { rows: r.rows };
      },
      close: () => client.end()
    };
  }
  throw new Error(`unknown --target ${target}`);
}

const checkpoints: CheckpointStore = {
  async load(key) {
    const p = path.join(outDir, `checkpoint-${key}.json`);
    return fs.existsSync(p) ? (JSON.parse(fs.readFileSync(p, "utf8")) as RegionCheckpoint) : null;
  },
  async save(cp) {
    fs.writeFileSync(path.join(outDir, `checkpoint-${cp.regionKey}.json`), JSON.stringify(cp, null, 2));
  }
};

const fetchImpl: FetchLike = (url, init) => fetch(url, init) as never;

const elementsFile = arg("elements-file");
const elementsSource = elementsFile
  ? (() => {
      const j = JSON.parse(fs.readFileSync(path.resolve(elementsFile), "utf8"));
      return { elements: j.elements, sourceTimestamp: j.osm_base_timestamp ?? null, label: `geofabrik:${j.source}` };
    })()
  : null;
if (elementsSource) console.log(`offline source ${elementsSource.label} (${elementsSource.elements.length} elements, OSM base ${elementsSource.sourceTimestamp ?? "unknown"})`);

const db = await openDb();
const reports = [];
try {
  for (const key of regionKeys) {
    const region = findRegion(key);
    if (!region) throw new Error(`unknown region ${key}`);
    console.log(`== ${region.key} (${region.label}) mode=${mode} target=${target}`);
    const { report, spots } = await runRegionImport({
      region,
      mode,
      fetch: fetchImpl,
      db: db?.run ?? null,
      checkpoints,
      force: flag("force"),
      tileDeg: Number(arg("tile-deg") ?? 0.5),
      pauseMs: Number(arg("pause-ms") ?? 4000),
      maxTiles: arg("max-tiles") ? Number(arg("max-tiles")) : undefined,
      includeUnnamed: flag("include-unnamed"),
      overpassUrl: arg("overpass-url"),
      elementsSource,
      onTileElements: (tile, els) => fs.writeFileSync(path.join(cacheDir, `${key}__${tile.replace(/[,.-]/g, "_")}.json`), JSON.stringify(els)),
      loadTileElements: async (tile) => {
        const p = path.join(cacheDir, `${key}__${tile.replace(/[,.-]/g, "_")}.json`);
        return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
      },
      log: (m) => console.log(`   ${m}`)
    });
    fs.writeFileSync(path.join(outDir, `report-${key}-${mode.toLowerCase()}.json`), JSON.stringify(report, null, 2));
    if (mode === "DRY_RUN") {
      fs.writeFileSync(path.join(outDir, `spots-${key}.json`), JSON.stringify(spots));
    }
    reports.push(report);
    console.log(
      `   status=${report.status} fetched=${report.fetched} accepted=${report.accepted} skipped=${report.skipped} duplicates=${report.duplicates}` +
        (mode === "APPLY" ? ` inserted=${report.inserted} updated=${report.updated} unchanged=${report.unchanged} missing=${report.markedMissing}` : ` wouldInsert=${report.wouldInsert} wouldUpdate=${report.wouldUpdate}`)
    );
  }
} finally {
  await db?.close();
}
fs.writeFileSync(path.join(outDir, `run-${Date.now()}.json`), JSON.stringify(reports, null, 2));
process.exit(reports.some((r) => r.status === "FAILED") ? 1 : 0);
