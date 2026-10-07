import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { describe, expect, it, vi } from "vitest";

const setWorkerUrl = vi.fn();

vi.mock("maplibre-gl", () => ({
  setWorkerUrl: (...args: unknown[]) => setWorkerUrl(...args)
}));

import { ensureMapLibreWorker, MAPLIBRE_WORKER_URL } from "./maplibre-setup";

const require = createRequire(import.meta.url);

describe("MapLibre worker URL", () => {
  it("calls setWorkerUrl once with the same-origin worker", () => {
    ensureMapLibreWorker();
    ensureMapLibreWorker();
    expect(setWorkerUrl).toHaveBeenCalledTimes(1);
    expect(setWorkerUrl).toHaveBeenCalledWith(MAPLIBRE_WORKER_URL);
    expect(MAPLIBRE_WORKER_URL).toBe("/vendor/maplibre/6.9.0/maplibre-gl-worker.mjs");
  });

  it("matches the installed maplibre-gl version and the files the worker imports", () => {
    const version = require("maplibre-gl/package.json").version as string;
    expect(MAPLIBRE_WORKER_URL).toBe(`/vendor/maplibre/${version}/maplibre-gl-worker.mjs`);

    const workerPath = path.join(process.cwd(), "public", MAPLIBRE_WORKER_URL.replace(/^\//, ""));
    const sharedPath = path.join(path.dirname(workerPath), "maplibre-gl-shared.mjs");
    expect(fs.existsSync(workerPath)).toBe(true);
    expect(fs.existsSync(sharedPath)).toBe(true);
    expect(fs.readFileSync(workerPath, "utf8")).toContain('from"./maplibre-gl-shared.mjs"');
  });
});
