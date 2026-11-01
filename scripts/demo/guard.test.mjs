import { test } from "node:test";
import assert from "node:assert/strict";
import { assertDemoSeedTarget } from "./_guard.mjs";
const P = "https://prodref.supabase.co", D = "https://demoref.supabase.co";
test("refuses non-demo", () => assert.throws(() => assertDemoSeedTarget({ APP_ENV: "production", DEMO_SUPABASE_URL: D })));
test("refuses missing url", () => assert.throws(() => assertDemoSeedTarget({ APP_ENV: "demo" })));
test("refuses prod url", () => assert.throws(() => assertDemoSeedTarget({ APP_ENV: "demo", DEMO_SUPABASE_URL: P, FITCONNECT_PROD_SUPABASE_URL: P, DEMO_SUPABASE_SERVICE_ROLE_KEY: "k" })));
test("refuses prod in shell", () => assert.throws(() => assertDemoSeedTarget({ APP_ENV: "demo", DEMO_SUPABASE_URL: D, FITCONNECT_PROD_SUPABASE_URL: P, SUPABASE_URL: P, DEMO_SUPABASE_SERVICE_ROLE_KEY: "k" })));
test("accepts isolated demo", () => assert.equal(assertDemoSeedTarget({ APP_ENV: "demo", DEMO_SUPABASE_URL: D, FITCONNECT_PROD_SUPABASE_URL: P, DEMO_SUPABASE_SERVICE_ROLE_KEY: "k" }).url, D));
