import type { APIRequestContext, APIResponse } from "@playwright/test";

/**
 * GET with short retries for transient Next/dev-server load (ECONNRESET / timeouts).
 * Does not soften status/body assertions — callers still verify the response.
 */
export async function getWithRetry(
  request: APIRequestContext,
  url: string,
  opts: { attempts?: number; timeoutMs?: number } = {}
): Promise<APIResponse> {
  const attempts = opts.attempts ?? 3;
  const timeout = opts.timeoutMs ?? 45_000;
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await request.get(url, { timeout });
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const retryable = /ECONNRESET|ETIMEDOUT|Timeout|socket hang up|ECONNREFUSED|aborted/i.test(msg);
      if (!retryable || i === attempts - 1) throw error;
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }
  throw lastError;
}
