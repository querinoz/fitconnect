#!/usr/bin/env node
// DEMO-only stub (seed-marketplace). Targets the DEMO Supabase project exclusively. Not yet implemented.
import { assertDemoSeedTarget } from "./_guard.mjs";
try {
  const target = assertDemoSeedTarget();
  console.log(`[seed-marketplace] guard OK for host ${new URL(target.url).host}. Stub: no writes performed.`);
  process.exit(0);
} catch (e) {
  console.error(`[seed-marketplace] ${e.message}`);
  process.exit(1);
}
