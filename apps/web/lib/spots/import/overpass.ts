import type { Bbox, OsmElement } from "./osm-normalize";
import { overpassSelectors } from "./osm-sport-mapping";

export const DEFAULT_OVERPASS_URL = "https://overpass-api.de/api/interpreter";
export const IMPORTER_USER_AGENT = "FitConnect-spot-importer/1.0 (+https://github.com/querinoz; bounded regional batches)";

export function buildOverpassQuery(b: Bbox, timeoutS = 120): string {
  const bbox = `(${b.south},${b.west},${b.north},${b.east})`;
  const parts = overpassSelectors().map((sel) => `  ${sel}${bbox};`);
  return `[out:json][timeout:${timeoutS}];\n(\n${parts.join("\n")}\n);\nout center tags qt;`;
}

export type FetchLike = (url: string, init: { method: string; body: string; headers: Record<string, string>; signal?: AbortSignal }) => Promise<{
  ok: boolean;
  status: number;
  headers: { get(name: string): string | null };
  json(): Promise<unknown>;
  text(): Promise<string>;
}>;

export type OverpassResult = { elements: OsmElement[]; sourceTimestamp: string | null; attempts: number };

export class OverpassError extends Error {
  constructor(message: string, readonly status: number, readonly attempts: number) {
    super(message);
  }
}

/** POST a bounded query with exponential backoff on 429/5xx/timeouts. Honors Retry-After. */
export async function fetchOverpass(
  query: string,
  opts: { fetch: FetchLike; url?: string; maxAttempts?: number; baseDelayMs?: number; sleep?: (ms: number) => Promise<void> }
): Promise<OverpassResult> {
  const max = opts.maxAttempts ?? 5;
  const base = opts.baseDelayMs ?? 2000;
  const sleep = opts.sleep ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  let lastStatus = 0;
  let lastMsg = "";
  for (let attempt = 1; attempt <= max; attempt++) {
    try {
      const res = await opts.fetch(opts.url ?? DEFAULT_OVERPASS_URL, {
        method: "POST",
        body: new URLSearchParams({ data: query }).toString(),
        headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": IMPORTER_USER_AGENT }
      });
      lastStatus = res.status;
      if (res.ok) {
        const body = (await res.json()) as { elements?: OsmElement[]; osm3s?: { timestamp_osm_base?: string }; remark?: string };
        if (body.remark && /runtime error|timed out|out of memory/i.test(body.remark)) {
          lastMsg = body.remark.slice(0, 200);
          throw new OverpassError(lastMsg, 200, attempt);
        }
        return { elements: body.elements ?? [], sourceTimestamp: body.osm3s?.timestamp_osm_base ?? null, attempts: attempt };
      }
      lastMsg = `HTTP ${res.status}`;
      if (res.status !== 429 && res.status < 500) throw new OverpassError(lastMsg, res.status, attempt);
      const retryAfter = Number(res.headers.get("retry-after"));
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : base * 2 ** (attempt - 1));
    } catch (e) {
      if (e instanceof OverpassError && e.status !== 200 && e.status !== 429 && e.status < 500) throw e;
      lastMsg = e instanceof Error ? e.message.slice(0, 200) : String(e);
      if (attempt < max) await sleep(base * 2 ** (attempt - 1));
    }
  }
  throw new OverpassError(`overpass failed after ${max} attempts: ${lastMsg}`, lastStatus, max);
}
