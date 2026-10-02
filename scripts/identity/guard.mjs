/**
 * Shared guard for identity scripts that touch accounts.
 *
 * These scripts may only run against an environment that is PROVEN non-production:
 *   FITCONNECT_ENV ∈ {development, test, staging, local}
 *   AND the Firebase project id is on the explicit test allowlist FITCONNECT_TEST_FIREBASE_PROJECTS
 *   AND it is not on FITCONNECT_PRODUCTION_FIREBASE_PROJECTS (optional denylist).
 * Anything else → HUMAN_DECISION_REQUIRED: ENVIRONMENT CONFIRMATION. Nothing is created or deleted.
 *
 * Secrets (TEST_ADMIN_PASSWORD, service-account JSON) are read from the environment only and are never
 * printed, logged, written to disk, or committed.
 */
import fs from "node:fs";
import path from "node:path";

export const NON_PRODUCTION_ENVS = new Set(["development", "test", "staging", "local"]);

export function list(name) {
  return (process.env[name] ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function resolveFirebaseProjectId() {
  return (
    process.env.FIREBASE_ADMIN_PROJECT_ID?.trim() ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
    null
  );
}

/** Returns { ok: true, env, projectId } or { ok: false, decision, reason } — never throws. */
export function classifyEnvironment() {
  const env = (process.env.FITCONNECT_ENV ?? "").trim().toLowerCase();
  const projectId = resolveFirebaseProjectId();
  const allow = list("FITCONNECT_TEST_FIREBASE_PROJECTS");
  const deny = list("FITCONNECT_PRODUCTION_FIREBASE_PROJECTS");
  const decision = "HUMAN_DECISION_REQUIRED: ENVIRONMENT CONFIRMATION";

  if (!NON_PRODUCTION_ENVS.has(env)) {
    return { ok: false, decision, reason: `FITCONNECT_ENV must be one of ${[...NON_PRODUCTION_ENVS].join("|")} (got "${env || "unset"}")` };
  }
  if (!projectId) return { ok: false, decision, reason: "Firebase project id is not set" };
  if (deny.includes(projectId)) return { ok: false, decision, reason: `project ${projectId} is listed as production` };
  if (!allow.includes(projectId)) {
    return { ok: false, decision, reason: `project ${projectId} is not on FITCONNECT_TEST_FIREBASE_PROJECTS` };
  }
  return { ok: true, env, projectId };
}

export function loadServiceAccount() {
  const inline = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (inline) return JSON.parse(inline);
  const p = process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim();
  if (p && fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, "utf8"));
  return null;
}

export async function firebaseAdminAuth(projectId) {
  const { initializeApp, cert, applicationDefault, getApps } = await import("firebase-admin/app");
  const { getAuth } = await import("firebase-admin/auth");
  const sa = loadServiceAccount();
  if (getApps().length === 0) {
    initializeApp({ credential: sa ? cert(sa) : applicationDefault(), projectId });
  }
  return getAuth();
}

export function report(obj) {
  console.log(JSON.stringify(obj, null, 2));
}

export function backupDir(root) {
  const dir = path.join(root, ".fitconnect", "identity-backups");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
