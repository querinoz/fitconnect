#!/usr/bin/env node
/**
 * Test-environment ADMIN bootstrap (idempotent).
 *
 *   FITCONNECT_ENV=test \
 *   FITCONNECT_TEST_FIREBASE_PROJECTS=<test-project-id> \
 *   FIREBASE_ADMIN_PROJECT_ID=<test-project-id> \
 *   GOOGLE_APPLICATION_CREDENTIALS=<service-account.json> \
 *   DATABASE_URL=<test database url> \
 *   TEST_ADMIN_EMAIL=admin@admin.com \
 *   TEST_ADMIN_PASSWORD=<secret, injected — never committed> \
 *   node scripts/identity/test-admin-bootstrap.mjs [--reset-password]
 *
 * - absent → create (Firebase Auth, email verified) + identity_profiles + user_roles 'admin' + athlete capability
 * - present → verify (no duplicate); password is only rotated with --reset-password
 * - production / unproven environment → refuses (HUMAN_DECISION_REQUIRED: ENVIRONMENT CONFIRMATION)
 * Admin still signs in through Firebase — there is no backdoor login or password endpoint.
 */
import { classifyEnvironment, firebaseAdminAuth, report } from "./guard.mjs";

const env = classifyEnvironment();
if (!env.ok) {
  report({ BOOTSTRAP: "BLOCKED", DECISION: env.decision, REASON: env.reason });
  process.exit(3);
}

const email = (process.env.TEST_ADMIN_EMAIL ?? "admin@admin.com").trim().toLowerCase();
const password = process.env.TEST_ADMIN_PASSWORD;
if (!password) {
  report({ BOOTSTRAP: "BLOCKED", REASON: "TEST_ADMIN_PASSWORD secret not injected" });
  process.exit(2);
}
if (!process.env.DATABASE_URL) {
  report({ BOOTSTRAP: "BLOCKED", REASON: "DATABASE_URL (test database) not set" });
  process.exit(2);
}

const auth = await firebaseAdminAuth(env.projectId);
let user;
let created = false;
try {
  user = await auth.getUserByEmail(email);
  if (process.argv.includes("--reset-password")) {
    await auth.updateUser(user.uid, { password, emailVerified: true });
  }
} catch (e) {
  if (e?.code !== "auth/user-not-found") throw e;
  user = await auth.createUser({ email, password, emailVerified: true, displayName: "FitConnect Test Admin" });
  created = true;
}

const { default: pg } = await import("pg");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("begin");
  await client.query(
    `insert into public.identity_profiles (id, email, display_name) values ($1, $2, 'FitConnect Test Admin')
     on conflict (id) do update set email = excluded.email`,
    [user.uid, email]
  );
  await client.query(`delete from public.user_roles where uid = $1 and role <> 'admin'`, [user.uid]);
  await client.query(
    `insert into public.user_roles (uid, role) select $1, 'admin'
     where not exists (select 1 from public.user_roles where uid = $1 and role = 'admin')`,
    [user.uid]
  );
  await client.query(
    `insert into public.user_capabilities (uid, capability, source) values ($1, 'athlete', 'athlete_default')
     on conflict (uid, capability) do nothing`,
    [user.uid]
  );
  await client.query("commit");
} catch (e) {
  await client.query("rollback");
  throw e;
}
const check = await client.query(
  `select (select count(*)::int from public.user_roles where uid = $1 and role = 'admin') as admin_rows,
          (select count(*)::int from public.user_capabilities where uid = $1 and capability = 'athlete') as athlete_rows`,
  [user.uid]
);
await client.end();

// Optional end-to-end sign-in check through the normal Firebase path (no custom endpoint).
let signIn = "SKIPPED (NEXT_PUBLIC_FIREBASE_API_KEY not set)";
const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
if (apiKey) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true })
  });
  signIn = res.ok ? "PASS" : `FAIL (${res.status})`;
}

report({
  BOOTSTRAP: "PASS",
  ENV: env.env,
  PROJECT: env.projectId,
  EMAIL: email,
  CREATED: created,
  ADMIN_ROLE: check.rows[0].admin_rows === 1,
  ATHLETE_BASE: check.rows[0].athlete_rows === 1,
  SIGN_IN: signIn
});
