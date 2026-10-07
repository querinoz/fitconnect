"use client";

import { setWorkerUrl } from "maplibre-gl";

/**
 * Same-origin MapLibre worker. Next webpack replaces `import.meta.url` with a
 * `file://` path, so MapLibre's default worker URL is empty and the map paints
 * only the style background. `scripts/copy-maplibre-worker.mjs` copies
 * `maplibre-gl-worker.mjs` and `maplibre-gl-shared.mjs` to this directory.
 * The version segment must match the installed `maplibre-gl` package.
 */
export const MAPLIBRE_WORKER_URL = "/vendor/maplibre/6.9.0/maplibre-gl-worker.mjs";

let installed = false;

/** Call once, at module scope, before any `<Map>` mounts. */
export function ensureMapLibreWorker(): void {
  if (installed || typeof window === "undefined") return;
  setWorkerUrl(MAPLIBRE_WORKER_URL);
  installed = true;
}
