import { describe, expect, it } from "vitest";
import { applyTestDbGuard, isLocalPostgresUrl } from "./db-guard";

describe("test db guard (t76s611)", () => {
  it("strips database credentials by default", () => {
    const env = { DATABASE_URL: "postgres://u:p@db.example.com/x", SUPABASE_SERVICE_ROLE_KEY: "k", OTHER: "1" } as unknown as NodeJS.ProcessEnv;
    applyTestDbGuard(env);
    expect(env.DATABASE_URL).toBeUndefined();
    expect(env.SUPABASE_SERVICE_ROLE_KEY).toBeUndefined();
    expect(env.OTHER).toBe("1");
  });
  it("refuses a non-local Postgres even when DB tests are allowed", () => {
    const env = { FC_ALLOW_DB_TESTS: "1", DATABASE_URL: "postgres://u:p@db.example.com/x" } as unknown as NodeJS.ProcessEnv;
    expect(() => applyTestDbGuard(env)).toThrow(/non-local/);
  });
  it("accepts localhost when DB tests are allowed", () => {
    const env = { FC_ALLOW_DB_TESTS: "1", DATABASE_URL: "postgres://u:p@localhost:5432/x" } as unknown as NodeJS.ProcessEnv;
    expect(() => applyTestDbGuard(env)).not.toThrow();
    expect(isLocalPostgresUrl("postgres://127.0.0.1/x")).toBe(true);
  });
  it("leaves this process without DATABASE_URL", () => {
    if (process.env.FC_ALLOW_DB_TESTS !== "1") expect(process.env.DATABASE_URL).toBeUndefined();
  });
});