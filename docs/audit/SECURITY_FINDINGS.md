# Security Findings

**Audit:** 2026-10-21T09:56:39Z | `cursor/zenith-gitleaks-perms-0445` @ `16603e5ad95c3fdaa8601665f7eea5f6c7166bc8`  
**Scope:** Static review of auth middleware, selected API gates, RLS presence, env handling. No penetration test. No secrets printed.

| ID | Severity | Title | Status | Evidence |
| --- | --- | --- | --- | --- |
| S-001 | medium | Demo mode disables Firebase cookie enforcement on protected HTML routes | by_design_risk | apps/web/lib/auth/middleware-auth.ts resolveProtectedRouteGate → open when demoMode |
| S-002 | info | Spots API documents non-exposure of exact public coordinates and secret spots | positive_control | apps/web/app/api/v1/spots/route.ts response notes |
| S-003 | medium | MCP POST requires auth + rate limit; GET discover may leak tool names when unauthenticated | review | apps/web/app/api/v1/mcp/route.ts returns mcpDiscoverPayload(null) with toolsAuthRequired when unauth |
| S-004 | high | Privileged env vars (FIREBASE_SERVICE_ACCOUNT_JSON, STRIPE secrets, webhook secrets) must never be client-exposed — names present server-side | configuration_hygiene | env name inventory; values not read |
| S-005 | medium | Ingestion webhook depends on INGESTION_WEBHOOK_SECRET — verify signature enforcement in route | verify | apps/web/app/api/v1/ingestion/webhook/route.ts (inspect signature path in ops) |
| S-006 | info | ~135 CREATE POLICY statements across supabase migrations — RLS present in repo; remote enforcement not verified | not_runtime_verified | rg count on supabase/migrations |
| S-007 | medium | iOS placeholder GoogleService-Info.plist must not call FirebaseApp.configure — guard exists | positive_control | FirebaseBootstrap.swift isPlaceholderPlist |
| S-008 | low | tRPC playground route present (/api/trpc-playground) — ensure disabled/locked in production | review | apps/web/app/api/trpc-playground/route.ts |

## Auth flow (facts)

1. HTML protected prefixes listed in `PROTECTED_PREFIXES` (`middleware-auth.ts`).
2. Gate modes: `open` (demo), `auth_unavailable` (Firebase not configured), `require_firebase` (cookie required).
3. Comment in middleware: demo-session cookie is NOT an auth factor when Firebase gate is on.
4. API routes commonly call `requireAuth` (e.g. persona chat, mcp, spots, readiness compute).

## Not claimed

This audit does **not** certify the application as secure for production. RLS and webhook signatures need environment verification.
