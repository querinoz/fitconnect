import { describe, expect, it } from "vitest";
import { isMemoryPersistence, persistenceReady } from "./config";

describe("persistence config", () => {
  it("keeps LOCAL_DEMO in memory when Supabase is not configured", () => {
    const env = { NEXT_PUBLIC_DEMO_MODE: "true" };
    expect(isMemoryPersistence(env)).toBe(true);
    expect(persistenceReady(env)).toBe(true);
  });

  it("does not treat a configured Supabase project as memory just because demo mode is on", () => {
    const env = {
      NEXT_PUBLIC_DEMO_MODE: "true",
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      DATABASE_URL: "postgres://localhost/fitconnect"
    };
    expect(isMemoryPersistence(env)).toBe(false);
    expect(persistenceReady(env)).toBe(true);
  });

  it("stays closed when demo mode is off and nothing is configured", () => {
    const env = { NEXT_PUBLIC_DEMO_MODE: "false" };
    expect(isMemoryPersistence(env)).toBe(false);
    expect(persistenceReady(env)).toBe(false);
  });
});
