import { describe, expect, it } from "vitest";
import { getPgPool, PG_CONNECT_TIMEOUT_MS, PG_QUERY_TIMEOUT_MS } from "./pg-pool";
import { isDatabaseConfigured } from "./client";

describe("pg pool docker-host refusal", () => {
  it("does not construct a Pool for hostname base", () => {
    const prev = process.env.DATABASE_URL;
    process.env.DATABASE_URL = "postgres://user:pass@base:5432/postgres";
    try {
      expect(isDatabaseConfigured()).toBe(false);
      expect(getPgPool()).toBeNull();
    } finally {
      if (prev === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = prev;
    }
  });
});

describe("pg pool timeouts", () => {
  it("bounds connect and query time so API routes cannot hang forever", () => {
    expect(PG_CONNECT_TIMEOUT_MS).toBeGreaterThan(0);
    expect(PG_CONNECT_TIMEOUT_MS).toBeLessThanOrEqual(10_000);
    expect(PG_QUERY_TIMEOUT_MS).toBeGreaterThan(0);
    expect(PG_QUERY_TIMEOUT_MS).toBeLessThanOrEqual(30_000);
  });
});
