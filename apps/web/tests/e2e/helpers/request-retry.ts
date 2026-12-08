import type { APIRequestContext, APIResponse, Page, Response } from "@playwright/test";

type RetryOpts = { attempts?: number; timeoutMs?: number };

function isRetryable(error: unknown) {
  const msg = error instanceof Error ? error.message : String(error);
  return /ECONNRESET|ERR_CONNECTION_RESET|ETIMEDOUT|Timeout|socket hang up|ECONNREFUSED|aborted|net::ERR_/i.test(
    msg
  );
}

async function withRetry(
  run: () => Promise<APIResponse>,
  opts: RetryOpts = {}
): Promise<APIResponse> {
  const attempts = opts.attempts ?? 3;
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await run();
    } catch (error) {
      lastError = error;
      if (!isRetryable(error) || i === attempts - 1) throw error;
      await new Promise((r) => setTimeout(r, 500 * (i + 1)));
    }
  }
  throw lastError;
}

/**
 * GET with short retries for transient Next/dev-server load (ECONNRESET / timeouts).
 * Does not soften status/body assertions — callers still verify the response.
 */
export async function getWithRetry(
  request: APIRequestContext,
  url: string,
  opts: RetryOpts & { maxRedirects?: number } = {}
): Promise<APIResponse> {
  const timeout = opts.timeoutMs ?? 45_000;
  const maxRedirects = opts.maxRedirects;
  return withRetry(
    () =>
      request.get(
        url,
        maxRedirects === undefined ? { timeout } : { timeout, maxRedirects }
      ),
    opts
  );
}

/** POST sibling of getWithRetry — same retry policy, same assertion contract. */
export async function postWithRetry(
  request: APIRequestContext,
  url: string,
  data?: unknown,
  opts: RetryOpts = {}
): Promise<APIResponse> {
  const timeout = opts.timeoutMs ?? 45_000;
  return withRetry(
    () => request.post(url, data === undefined ? { timeout } : { data, timeout }),
    opts
  );
}

/**
 * page.goto with retries for transient Next/dev resets under workers=2.
 * Callers still assert status / URL — this only absorbs connection drops.
 */
export async function gotoWithRetry(
  page: Page,
  url: string,
  opts: RetryOpts & { waitUntil?: "domcontentloaded" | "load" | "commit" } = {}
): Promise<Response | null> {
  const attempts = opts.attempts ?? 3;
  const waitUntil = opts.waitUntil ?? "domcontentloaded";
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await page.goto(url, { waitUntil, timeout: opts.timeoutMs ?? 60_000 });
    } catch (error) {
      lastError = error;
      if (!isRetryable(error) || i === attempts - 1) throw error;
      await new Promise((r) => setTimeout(r, 600 * (i + 1)));
    }
  }
  throw lastError;
}
