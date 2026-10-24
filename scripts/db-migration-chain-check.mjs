#!/usr/bin/env node
/**
 * Replays supabase/migrations/NNN_*.sql in order on an in-process Postgres (PGlite) and then
 * asserts, at the database layer:
 *   - Sports Intelligence Map privacy + certification rules (033–039)
 *   - athlete-first identity: athlete default, coach only with a live plan, admin never client-set,
 *     coach ↔ athlete access = relationship + consent + scope + live entitlement (040)
 *
 *   pnpm dlx -p @electric-sql/pglite node scripts/db-migration-chain-check.mjs
 *   # or, with the package installed:  node scripts/db-migration-chain-check.mjs
 *
 * Why: migration 037 once shipped with a `CREATE OR REPLACE VIEW` that cannot apply on top of
 * 033/034. This check catches chain breaks before anything reaches the hosted database.
 * It never connects to a real database and never modifies migration files.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dir = path.join(root, "supabase/migrations");

let PGlite;
try {
  ({ PGlite } = await import("@electric-sql/pglite"));
} catch {
  console.error("Missing @electric-sql/pglite. Run: pnpm dlx -p @electric-sql/pglite node scripts/db-migration-chain-check.mjs");
  process.exit(2);
}

// Minimal Supabase surface the migrations expect (roles + auth helpers). Not a Supabase emulator.
const PRELUDE = `
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN CREATE ROLE anon NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='service_role') THEN CREATE ROLE service_role NOLOGIN BYPASSRLS; END IF;
END $$;
CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
CREATE OR REPLACE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
CREATE OR REPLACE FUNCTION auth.role() RETURNS text LANGUAGE sql STABLE AS $$ SELECT current_setting('request.jwt.claim.role', true) $$;
CREATE TABLE IF NOT EXISTS auth.users (id uuid PRIMARY KEY, email text, raw_user_meta_data jsonb, created_at timestamptz default now());
`;

const db = new PGlite();
await db.exec(PRELUDE);

const files = fs.readdirSync(dir).filter((f) => /^\d{3}_.*\.sql$/.test(f)).sort();
let failed = false;
for (const f of files) {
  try {
    await db.exec(fs.readFileSync(path.join(dir, f), "utf8"));
    console.log(`OK    ${f}`);
  } catch (e) {
    console.log(`FAIL  ${f} → ${String(e.message).split("\n")[0]}`);
    failed = true;
    break;
  }
}
if (failed) process.exit(1);

const checks = [];
async function check(name, fn) {
  try {
    await fn();
    checks.push([name, true]);
  } catch (e) {
    checks.push([name, false, String(e.message ?? e)]);
  }
}
async function expectReject(sql) {
  try {
    await db.exec(sql);
  } catch {
    return;
  }
  throw new Error(`expected rejection: ${sql.slice(0, 80)}…`);
}

const base = `name, sport_key, approx_lat, approx_lng, visibility, access_status, difficulty, risk, creator_id`;
await db.exec(`
  INSERT INTO public.training_spots (${base}, exact_lat, exact_lng, is_secret, spot_kind, moderation_state)
  VALUES ('Public ridge', 'RUNNING', 38.70, -9.10, 'PUBLIC', 'PUBLIC', 'INTERMEDIATE', 'LOW', 'owner-a', 38.7011, -9.1011, false, 'STANDARD', 'VERIFIED'),
         ('Hidden cove', 'SWIMMING', 38.71, -9.20, 'APPROXIMATE', 'PUBLIC', 'INTERMEDIATE', 'LOW', 'owner-a', 38.7123, -9.2045, true, 'SECRET', 'VERIFIED');
`);

await check("public view never returns secret spots", async () => {
  const r = await db.query(`SELECT count(*)::int AS n FROM public.training_spots_public WHERE name = 'Hidden cove'`);
  if (r.rows[0].n !== 0) throw new Error("secret spot visible");
});
await check("public view never returns exact coordinates", async () => {
  const r = await db.query(`SELECT count(*)::int AS n FROM public.training_spots_public WHERE exact_lat IS NOT NULL OR exact_lng IS NOT NULL`);
  if (r.rows[0].n !== 0) throw new Error("exact coordinates exposed");
});
await check("public view does not expose creator ids", async () => {
  const r = await db.query(
    `SELECT count(*)::int AS n FROM information_schema.columns WHERE table_schema='public' AND table_name='training_spots_public' AND column_name='creator_id'`
  );
  if (r.rows[0].n !== 0) throw new Error("creator_id column present");
});
await check("public view is security_invoker (no SECURITY DEFINER bypass)", async () => {
  const r = await db.query(
    `SELECT coalesce(array_to_string(reloptions, ','), '') AS o FROM pg_class WHERE oid = 'public.training_spots_public'::regclass`
  );
  if (!/security_invoker=(true|on)/.test(r.rows[0].o)) throw new Error(`reloptions: ${r.rows[0].o}`);
});
await check("anon reads public spots through the view", async () => {
  await db.exec(`SET ROLE anon;`);
  const r = await db.query(`SELECT name FROM public.training_spots_public ORDER BY name`);
  await db.exec(`RESET ROLE;`);
  const names = r.rows.map((x) => x.name);
  // 042 adds sourced public seed rows, so assert on the two fixture rows rather than the full list.
  if (!names.includes("Public ridge") || names.includes("Hidden cove")) {
    throw new Error(`anon saw fixture rows: ${names.filter((n) => n === "Public ridge" || n === "Hidden cove").join(",") || "none"}`);
  }
});
await db.exec(`RESET ROLE;`);
await check("anon cannot read exact coordinates from the base table", async () => {
  await expectReject(`SET ROLE anon; SELECT exact_lat FROM public.training_spots LIMIT 1;`);
  await db.exec(`RESET ROLE;`);
});
await db.exec(`RESET ROLE;`);
await check("authenticated cannot read exact coordinates or creator ids", async () => {
  await expectReject(`SET ROLE authenticated; SELECT exact_lng FROM public.training_spots LIMIT 1;`);
  await db.exec(`RESET ROLE;`);
  await expectReject(`SET ROLE authenticated; SELECT creator_id FROM public.training_spots LIMIT 1;`);
  await db.exec(`RESET ROLE;`);
});
await db.exec(`RESET ROLE;`);
await check("client cannot self-certify on insert (MASTER / VERIFIED)", async () => {
  await db.exec(`GRANT INSERT, UPDATE ON public.training_spots TO authenticated;`);
  await expectReject(`
    SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', 'owner-b', false);
    INSERT INTO public.training_spots (${base}, spot_kind, certification_status)
    VALUES ('Fake master', 'RUNNING', 38.7, -9.1, 'PUBLIC', 'PUBLIC', 'INTERMEDIATE', 'LOW', 'owner-b', 'MASTER', 'MASTER');`);
  await db.exec(`RESET ROLE;`);
});
await db.exec(`RESET ROLE;`);
await check("client can create an unverified standard spot", async () => {
  await db.exec(`
    SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', 'owner-b', false);
    INSERT INTO public.training_spots (${base}) VALUES ('Park loop', 'RUNNING', 38.72, -9.12, 'PUBLIC', 'PUBLIC', 'BEGINNER', 'LOW', 'owner-b');
    RESET ROLE;`);
});
await db.exec(`RESET ROLE;`);
await check("client cannot promote its own spot afterwards", async () => {
  await expectReject(`
    SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', 'owner-b', false);
    UPDATE public.training_spots SET moderation_state = 'VERIFIED' WHERE name = 'Park loop';`);
  await db.exec(`RESET ROLE;`);
});
await db.exec(`RESET ROLE;`);

// ── Athlete-first identity (040) ─────────────────────────────────────────────
const as = (uid) => `SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', '${uid}', false);`;
await db.exec(`
  INSERT INTO public.identity_profiles (id, email) VALUES
    ('ath-1', 'a1@test.local'), ('ath-2', 'a2@test.local'),
    ('coach-live', 'c1@test.local'), ('coach-expired', 'c2@test.local');
`);
await check("every new profile is an athlete (default capability, no role choice)", async () => {
  const r = await db.query(`SELECT count(*)::int AS n FROM public.user_capabilities WHERE capability='athlete' AND uid IN ('ath-1','ath-2','coach-live','coach-expired')`);
  if (r.rows[0].n !== 4) throw new Error(`athlete caps: ${r.rows[0].n}`);
});
await check("client cannot self-grant the coach capability", async () => {
  await expectReject(`${as("ath-1")} INSERT INTO public.user_capabilities (uid, capability) VALUES ('ath-1', 'coach');`);
  await db.exec(`RESET ROLE;`);
});
await db.exec(`RESET ROLE;`);
await check("client cannot delete its athlete base capability", async () => {
  await db.exec(`${as("ath-1")} DELETE FROM public.user_capabilities WHERE uid='ath-1' AND capability='athlete'; RESET ROLE;`);
  const r = await db.query(`SELECT count(*)::int AS n FROM public.user_capabilities WHERE uid='ath-1' AND capability='athlete'`);
  if (r.rows[0].n !== 1) throw new Error("athlete capability deleted");
});
await db.exec(`RESET ROLE;`);
await check("client cannot set role coach without a live coach plan", async () => {
  await db.exec(`DELETE FROM public.user_roles WHERE uid='ath-1';`);
  await expectReject(`${as("ath-1")} INSERT INTO public.user_roles (uid, role) VALUES ('ath-1', 'coach');`);
  await db.exec(`RESET ROLE;`);
});
await db.exec(`RESET ROLE;`);
await check("client can never assign itself admin", async () => {
  await expectReject(`${as("ath-2")} INSERT INTO public.user_roles (uid, role) VALUES ('ath-2', 'admin');`);
  await db.exec(`RESET ROLE;`);
});
await db.exec(`RESET ROLE;`);
await check("client cannot forge or modify its subscription (entitlement source)", async () => {
  await expectReject(`${as("ath-1")} INSERT INTO public.user_subscriptions (user_id, plan_id, status) VALUES ('ath-1', 'coach', 'active');`);
  await db.exec(`RESET ROLE;`);
  const r = await db.query(`SELECT count(*)::int AS n FROM public.user_subscriptions WHERE user_id='ath-1'`);
  if (r.rows[0].n !== 0) throw new Error("subscription forged");
});
await db.exec(`RESET ROLE;`);
// Server (webhook) writes the plans.
await db.exec(`
  INSERT INTO public.user_subscriptions (user_id, plan_id, status) VALUES ('coach-live', 'coach', 'active'), ('coach-expired', 'coach', 'canceled');
`);
await check("live coach plan → coach_entitlement_live true; cancelled → false", async () => {
  await db.exec(as("coach-live"));
  const a = await db.query(`SELECT public.coach_entitlement_live('coach-live') AS ok`);
  await db.exec(`RESET ROLE; ${as("coach-expired")}`);
  const b = await db.query(`SELECT public.coach_entitlement_live('coach-expired') AS ok`);
  await db.exec(`RESET ROLE;`);
  if (a.rows[0].ok !== true || b.rows[0].ok !== false) throw new Error(`live=${a.rows[0].ok} expired=${b.rows[0].ok}`);
});
await db.exec(`RESET ROLE;`);
await check("entitlement cannot be probed for another user", async () => {
  await db.exec(as("ath-1"));
  const r = await db.query(`SELECT public.coach_entitlement_live('coach-live') AS ok`);
  await db.exec(`RESET ROLE;`);
  if (r.rows[0].ok !== false) throw new Error("leaked another user's plan");
});
await db.exec(`RESET ROLE;`);
await check("entitled coach can switch the role mirror to coach; expired coach cannot", async () => {
  await db.exec(`${as("coach-live")} INSERT INTO public.user_roles (uid, role) VALUES ('coach-live', 'athlete'); RESET ROLE;`);
  await db.exec(`${as("coach-expired")} INSERT INTO public.user_roles (uid, role) VALUES ('coach-expired', 'athlete'); RESET ROLE;`);
  await db.exec(`${as("coach-live")} UPDATE public.user_roles SET role='coach' WHERE uid='coach-live'; RESET ROLE;`);
  const r = await db.query(`SELECT role::text AS role FROM public.user_roles WHERE uid='coach-live'`);
  if (r.rows[0]?.role !== "coach") throw new Error(`entitled coach blocked: ${r.rows[0]?.role}`);
  await expectReject(`${as("coach-expired")} UPDATE public.user_roles SET role='coach' WHERE uid='coach-expired';`);
  await db.exec(`RESET ROLE;`);
  const e = await db.query(`SELECT role::text AS role FROM public.user_roles WHERE uid='coach-expired'`);
  if (e.rows[0]?.role !== "athlete") throw new Error(`expired coach role: ${e.rows[0]?.role}`);
});
await db.exec(`RESET ROLE;`);
await check("only an entitled coach can invite; invitation grants nothing", async () => {
  await expectReject(`${as("coach-expired")} INSERT INTO public.coach_athlete_links (coach_uid, athlete_uid) VALUES ('coach-expired', 'ath-1');`);
  await db.exec(`RESET ROLE;`);
  await expectReject(`${as("coach-live")} INSERT INTO public.coach_athlete_links (coach_uid, athlete_uid, status, athlete_consent_at, scopes) VALUES ('coach-live', 'ath-1', 'ACTIVE', now(), '{training}');`);
  await db.exec(`RESET ROLE;`);
  await db.exec(`${as("coach-live")} INSERT INTO public.coach_athlete_links (coach_uid, athlete_uid) VALUES ('coach-live', 'ath-1'); RESET ROLE;`);
  await db.exec(as("coach-live"));
  const r = await db.query(`SELECT public.coach_can_access_athlete('coach-live', 'ath-1', 'training') AS ok`);
  await db.exec(`RESET ROLE;`);
  if (r.rows[0].ok !== false) throw new Error("invitation granted access");
});
await db.exec(`RESET ROLE;`);
await check("coach cannot activate or widen a link; athlete consent does", async () => {
  await db.exec(`${as("coach-live")} UPDATE public.coach_athlete_links SET status='ACTIVE', athlete_consent_at=now(), scopes='{training}' WHERE athlete_uid='ath-1'; RESET ROLE;`).catch(() => {});
  await db.exec(`RESET ROLE;`);
  const before = await db.query(`SELECT status FROM public.coach_athlete_links WHERE coach_uid='coach-live' AND athlete_uid='ath-1'`);
  if (before.rows[0].status !== "INVITED") throw new Error(`coach activated link: ${before.rows[0].status}`);
  await db.exec(`${as("ath-1")} UPDATE public.coach_athlete_links SET status='ACTIVE', athlete_consent_at=now(), scopes='{training,recovery}' WHERE coach_uid='coach-live'; RESET ROLE;`);
  await db.exec(as("coach-live"));
  const t = await db.query(`SELECT public.coach_can_access_athlete('coach-live', 'ath-1', 'training') AS ok`);
  const n = await db.query(`SELECT public.coach_can_access_athlete('coach-live', 'ath-1', 'nutrition') AS ok`);
  await db.exec(`RESET ROLE;`);
  if (t.rows[0].ok !== true) throw new Error("consented scope denied");
  if (n.rows[0].ok !== false) throw new Error("unconsented scope allowed");
});
await db.exec(`RESET ROLE;`);
await check("coach cannot see or access an unrelated athlete", async () => {
  await db.exec(as("coach-live"));
  const r = await db.query(`SELECT count(*)::int AS n FROM public.coach_athlete_links WHERE athlete_uid='ath-2'`);
  const a = await db.query(`SELECT public.coach_can_access_athlete('coach-live', 'ath-2', 'training') AS ok`);
  await db.exec(`RESET ROLE;`);
  if (r.rows[0].n !== 0 || a.rows[0].ok !== false) throw new Error("unrelated athlete visible");
});
await db.exec(`RESET ROLE;`);
await check("athlete cannot see another athlete's links", async () => {
  await db.exec(as("ath-2"));
  const r = await db.query(`SELECT count(*)::int AS n FROM public.coach_athlete_links`);
  await db.exec(`RESET ROLE;`);
  if (r.rows[0].n !== 0) throw new Error("foreign links visible");
});
await db.exec(`RESET ROLE;`);
await check("expired coach loses protected coach resources", async () => {
  await db.exec(`UPDATE public.user_subscriptions SET status='canceled' WHERE user_id='coach-live';`);
  await db.exec(as("coach-live"));
  const r = await db.query(`SELECT count(*)::int AS n FROM public.coach_athlete_links`);
  const a = await db.query(`SELECT public.coach_can_access_athlete('coach-live', 'ath-1', 'training') AS ok`);
  await db.exec(`RESET ROLE;`);
  await db.exec(`UPDATE public.user_subscriptions SET status='active' WHERE user_id='coach-live';`);
  if (r.rows[0].n !== 0 || a.rows[0].ok !== false) throw new Error("expired coach retained access");
});
await db.exec(`RESET ROLE;`);
await check("athlete can end the relationship; access stops", async () => {
  await db.exec(`${as("ath-1")} UPDATE public.coach_athlete_links SET status='ENDED' WHERE coach_uid='coach-live'; RESET ROLE;`);
  await db.exec(as("coach-live"));
  const a = await db.query(`SELECT public.coach_can_access_athlete('coach-live', 'ath-1', 'training') AS ok`);
  await db.exec(`RESET ROLE;`);
  const row = await db.query(`SELECT scopes, ended_at FROM public.coach_athlete_links WHERE coach_uid='coach-live' AND athlete_uid='ath-1'`);
  if (a.rows[0].ok !== false || row.rows[0].scopes.length !== 0 || !row.rows[0].ended_at) throw new Error("ended link still grants access");
});
await db.exec(`RESET ROLE;`);
await check("relationship parties are immutable", async () => {
  await expectReject(`${as("ath-1")} UPDATE public.coach_athlete_links SET coach_uid='coach-expired' WHERE coach_uid='coach-live';`);
  await db.exec(`RESET ROLE;`);
});
await db.exec(`RESET ROLE;`);
// ---- 044: multi-sport, community content, import provenance ----
const has044 = files.some((f) => f.startsWith("044_"));
if (has044) {
  await check("044: 042 per-sport copies are merged (one public row per OSM element)", async () => {
    const r = await db.query(`SELECT count(*)::int AS n FROM (SELECT external_id FROM public.training_spots_public WHERE external_id IS NOT NULL GROUP BY source_provider, external_id HAVING count(*) > 1) d`);
    if (r.rows[0].n !== 0) throw new Error(`${r.rows[0].n} duplicated elements`);
    const s = await db.query(`SELECT count(*)::int AS n FROM public.training_spot_sports ss JOIN public.training_spots t ON t.id = ss.spot_id WHERE t.merged_into IS NOT NULL`);
    if (s.rows[0].n !== 0) throw new Error("sports attached to merged copies");
  });
  await check("044: provider + external id is unique", async () => {
    await expectReject(`INSERT INTO public.training_spots (${base}, source_provider, external_id) VALUES ('d1','RUNNING',38.7,-9.1,'PUBLIC','PUBLIC',NULL,NULL,'osm','openstreetmap','node/1'),('d2','RUNNING',38.7,-9.1,'PUBLIC','PUBLIC',NULL,NULL,'osm','openstreetmap','node/1');`);
  });
  await check("044: invalid coordinates are rejected", async () => {
    await expectReject(`INSERT INTO public.training_spots (${base}) VALUES ('bad','RUNNING',95,-9.1,'PUBLIC','PUBLIC',NULL,NULL,'x');`);
  });
  for (const t of ["training_spot_likes", "training_spot_reviews", "training_spot_photos", "spot_import_batches", "training_spot_sports"]) {
    await check(`044: anon and authenticated cannot read or write ${t}`, async () => {
      await expectReject(`SET ROLE anon; SELECT * FROM public.${t} LIMIT 1;`);
      await db.exec(`RESET ROLE;`);
      await expectReject(`SET ROLE authenticated; SELECT * FROM public.${t} LIMIT 1;`);
      await db.exec(`RESET ROLE;`);
    });
    await db.exec(`RESET ROLE;`);
  }
  const spot = (await db.query(`SELECT id FROM public.training_spots WHERE name = 'Public ridge'`)).rows[0].id;
  await check("044: ratings are limited to 0-5 and comments to 280 characters", async () => {
    await expectReject(`INSERT INTO public.training_spot_reviews (spot_id, user_id, rating) VALUES ('${spot}', 'u-x', 6);`);
    await expectReject(`INSERT INTO public.training_spot_reviews (spot_id, user_id, rating) VALUES ('${spot}', 'u-x', -1);`);
    await expectReject(`INSERT INTO public.training_spot_reviews (spot_id, user_id, comment) VALUES ('${spot}', 'u-x', repeat('a', 281));`);
  });
  await check("044: average and count come from real reviews only; none means NULL", async () => {
    const before = await db.query(`SELECT rating_avg, review_count FROM public.training_spots WHERE id = '${spot}'`);
    if (before.rows[0].rating_avg !== null || before.rows[0].review_count !== 0) throw new Error("rating before any review");
    await db.exec(`INSERT INTO public.training_spot_reviews (spot_id, user_id, rating) VALUES ('${spot}', 'u-1', 4), ('${spot}', 'u-2', 5);
                   INSERT INTO public.training_spot_reviews (spot_id, user_id, comment) VALUES ('${spot}', 'u-3', 'Bom piso');`);
    const mid = await db.query(`SELECT rating_avg, review_count FROM public.training_spots WHERE id = '${spot}'`);
    if (mid.rows[0].rating_avg !== 4.5 || mid.rows[0].review_count !== 2) throw new Error(`got ${JSON.stringify(mid.rows[0])}`);
    await db.exec(`DELETE FROM public.training_spot_reviews WHERE spot_id = '${spot}';`);
    const after = await db.query(`SELECT rating_avg, review_count FROM public.training_spots WHERE id = '${spot}'`);
    if (after.rows[0].rating_avg !== null || after.rows[0].review_count !== 0) throw new Error("not reset");
  });
  await check("044: one review and one like per user and spot", async () => {
    await expectReject(`INSERT INTO public.training_spot_reviews (spot_id, user_id, rating) VALUES ('${spot}', 'u-9', 3), ('${spot}', 'u-9', 4);`);
    await db.exec(`INSERT INTO public.training_spot_likes (spot_id, user_id) VALUES ('${spot}', 'u-9');`);
    await expectReject(`INSERT INTO public.training_spot_likes (spot_id, user_id) VALUES ('${spot}', 'u-9');`);
    const n = await db.query(`SELECT like_count FROM public.training_spots WHERE id = '${spot}'`);
    if (n.rows[0].like_count !== 1) throw new Error(`like_count ${n.rows[0].like_count}`);
    await db.exec(`DELETE FROM public.training_spot_likes WHERE spot_id = '${spot}';`);
  });
  await check("044: clients cannot set like counts or provenance", async () => {
    await expectReject(`
      SET ROLE authenticated; SELECT set_config('request.jwt.claim.sub', 'owner-b', false);
      INSERT INTO public.training_spots (${base}, source_provider, external_id)
      VALUES ('Fake import', 'RUNNING', 38.7, -9.1, 'PUBLIC', 'PUBLIC', NULL, NULL, 'owner-b', 'openstreetmap', 'node/99');`);
    await db.exec(`RESET ROLE;`);
  });
  await db.exec(`RESET ROLE;`);
}

await check("migration 016 is byte-identical to its recorded hash", async () => {
  const crypto = await import("node:crypto");
  const h = crypto.createHash("sha256").update(fs.readFileSync(path.join(dir, "016_p1_data_canonical.sql"))).digest("hex");
  const expected = process.env.MIGRATION_016_SHA256;
  if (expected && h !== expected) throw new Error(`016 changed: ${h}`);
  console.log(`      016 sha256 ${h}`);
});

let bad = 0;
for (const [name, ok, why] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : ` — ${why}`}`);
  if (!ok) bad++;
}
console.log(`${files.length} migrations applied · ${checks.length - bad}/${checks.length} checks passed`);
process.exit(bad ? 1 : 0);
