#!/usr/bin/env node
/**
 * Test-environment account cleanup: keep ONLY the test admin.
 *
 *   FITCONNECT_ENV=test FITCONNECT_TEST_FIREBASE_PROJECTS=<id> FIREBASE_ADMIN_PROJECT_ID=<id> \
 *   GOOGLE_APPLICATION_CREDENTIALS=<sa.json> DATABASE_URL=<test db> TEST_ADMIN_EMAIL=admin@admin.com \
 *   node scripts/identity/test-account-cleanup.mjs            # DRY RUN (default): plan + backup only
 *   node scripts/identity/test-account-cleanup.mjs --execute  # delete after the plan is reviewed
 *
 * Steps: classify environment → enumerate Firebase users + identity_profiles → classify (keep admin) →
 * write a backup/export (.fitconnect/identity-backups, gitignored; contains PII — never commit) →
 * [--execute] delete Firebase users and their identity_profiles (FK cascades remove capabilities,
 * relationships and other owned rows) → orphan audit.
 * Refuses on production or any environment it cannot prove is non-production.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { backupDir, classifyEnvironment, firebaseAdminAuth, report } from "./guard.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const execute = process.argv.includes("--execute");

const env = classifyEnvironment();
if (!env.ok) {
  report({ CLEANUP: "BLOCKED", DECISION: env.decision, REASON: env.reason, DELETED: 0 });
  process.exit(3);
}
if (!process.env.DATABASE_URL) {
  report({ CLEANUP: "BLOCKED", REASON: "DATABASE_URL (test database) not set", DELETED: 0 });
  process.exit(2);
}
const adminEmail = (process.env.TEST_ADMIN_EMAIL ?? "admin@admin.com").trim().toLowerCase();

const auth = await firebaseAdminAuth(env.projectId);
const users = [];
let pageToken;
do {
  const page = await auth.listUsers(1000, pageToken);
  users.push(...page.users);
  pageToken = page.pageToken;
} while (pageToken);

const admin = users.find((u) => (u.email ?? "").toLowerCase() === adminEmail) ?? null;
if (!admin) {
  report({ CLEANUP: "BLOCKED", REASON: `test admin ${adminEmail} not found — run test-admin-bootstrap.mjs first`, DELETED: 0 });
  process.exit(4);
}
const toDelete = users.filter((u) => u.uid !== admin.uid);

const { default: pg } = await import("pg");
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const profiles = (await db.query(`select id, email, created_at from public.identity_profiles`)).rows;
const orphanProfiles = profiles.filter((p) => !users.some((u) => u.uid === p.id));

// Backup/export before any destructive step.
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const file = path.join(backupDir(root), `accounts-${env.projectId}-${stamp}.json`);
fs.writeFileSync(
  file,
  JSON.stringify(
    {
      env: env.env,
      projectId: env.projectId,
      keep: { uid: admin.uid, email: admin.email },
      firebaseUsers: toDelete.map((u) => ({ uid: u.uid, email: u.email ?? null, created: u.metadata.creationTime })),
      identityProfiles: profiles
    },
    null,
    2
  )
);

if (!execute) {
  await db.end();
  report({
    CLEANUP: "DRY_RUN",
    ENV: env.env,
    PROJECT: env.projectId,
    KEEP: adminEmail,
    WOULD_DELETE_FIREBASE_USERS: toDelete.length,
    WOULD_DELETE_ORPHAN_PROFILES: orphanProfiles.length,
    BACKUP: path.relative(root, file)
  });
  process.exit(0);
}

let deletedAuth = 0;
for (let i = 0; i < toDelete.length; i += 1000) {
  const batch = toDelete.slice(i, i + 1000).map((u) => u.uid);
  const res = await auth.deleteUsers(batch);
  deletedAuth += res.successCount;
}
const deleteIds = [...toDelete.map((u) => u.uid), ...orphanProfiles.map((p) => p.id)].filter((id) => id !== admin.uid);
await db.query("begin");
// Identity-owned rows first (tables without ON DELETE CASCADE), then the profiles (cascades the rest).
for (const [table, col] of [
  ["user_roles", "uid"],
  ["user_preferences", "uid"],
  ["onboarding_state", "uid"],
  ["user_subscriptions", "user_id"]
]) {
  try {
    await db.query("savepoint s");
    await db.query(`delete from public.${table} where ${col} = any($1::text[])`, [deleteIds]);
    await db.query("release savepoint s");
  } catch {
    await db.query("rollback to savepoint s");
  }
}
const { rowCount: deletedProfiles } = await db.query(`delete from public.identity_profiles where id = any($1::text[])`, [deleteIds]);
await db.query("commit");

// Orphan audit (identity-owned tables keyed by Firebase uid).
const orphanChecks = {};
for (const [table, col] of [
  ["user_roles", "uid"],
  ["user_capabilities", "uid"],
  ["user_preferences", "uid"],
  ["onboarding_state", "uid"],
  ["user_subscriptions", "user_id"],
  ["coach_athlete_links", "athlete_uid"],
  ["coach_athlete_links", "coach_uid"]
]) {
  try {
    const r = await db.query(
      `select count(*)::int as n from public.${table} t where not exists (select 1 from public.identity_profiles p where p.id = t.${col})`
    );
    orphanChecks[`${table}.${col}`] = r.rows[0].n;
  } catch (e) {
    orphanChecks[`${table}.${col}`] = `SKIPPED (${e.code ?? "error"})`;
  }
}
const remaining = (await db.query(`select count(*)::int as n from public.identity_profiles`)).rows[0].n;
await db.end();

report({
  CLEANUP: "PASS",
  ENV: env.env,
  PROJECT: env.projectId,
  KEPT: adminEmail,
  DELETED_FIREBASE_USERS: deletedAuth,
  DELETED_PROFILES: deletedProfiles,
  REMAINING_PROFILES: remaining,
  ORPHANS: orphanChecks,
  BACKUP: path.relative(root, file)
});
