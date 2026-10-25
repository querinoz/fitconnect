/**
 * Test DB guard (owner t76s611): vitest must never write to a real database.
 * Unless FC_ALLOW_DB_TESTS=1, every database / service credential is removed from the
 * test process so stores fall back to memory. With FC_ALLOW_DB_TESTS=1, only a
 * localhost Postgres is accepted; any other host aborts the run.
 */
const DB_ENV = /^(DATABASE_URL|DIRECT_URL|POSTGRES_.*|PG(HOST|USER|PASSWORD|DATABASE|PORT)|SUPABASE_.*|NEXT_PUBLIC_SUPABASE_.*|FIREBASE_SERVICE_ACCOUNT.*|GOOGLE_APPLICATION_CREDENTIALS)$/;
const LOCAL = /^(localhost|127\.0\.0\.1|::1|\[::1\]|host\.docker\.internal)$/i;

export function isLocalPostgresUrl(url: string): boolean {
  try {
    return LOCAL.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

export function applyTestDbGuard(env: NodeJS.ProcessEnv = process.env): string[] {
  if (env.FC_ALLOW_DB_TESTS === "1") {
    for (const key of ["DATABASE_URL", "DIRECT_URL", "POSTGRES_URL", "POSTGRES_PRISMA_URL", "POSTGRES_URL_NON_POOLING"]) {
      const v = env[key];
      if (v && !isLocalPostgresUrl(v)) {
        throw new Error(`[db-guard] ${key} points to a non-local host; refusing to run tests against it (t76s611).`);
      }
    }
    return [];
  }
  const removed = Object.keys(env).filter((k) => DB_ENV.test(k));
  for (const k of removed) delete env[k];
  return removed;
}

applyTestDbGuard();