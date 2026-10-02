# Secret Exposure Audit

**VERSION:** 1.0  
**DATE:** 2026-09-24  
**CLASSIFICATION:** INTERNAL / SECURITY  
**BRANCH:** `feat/fitconnect-roadmap-v10-v11`  
**COMMIT (remote tip at audit start):** `09ab456`

## Scope

- Working tree + tracked files (this branch)
- Pattern scan for live-looking secrets
- Env file placement vs `.gitignore`
- Known historical P0-SEC items (Strava tokens / RLS)

## Findings

| Item | Status | Evidence | Action |
| --- | --- | --- | --- |
| Root / web `.env.local`, `.env.vercel` | Present on disk | `git check-ignore` confirms ignored | Do not commit; rotate if ever shared |
| Tracked env templates | `.env.example`, `.env.test.example` only | `git ls-files "*.env*"` | OK — names only |
| Live `sk_live_` / PEM in app source | No matches outside tests/docs | ripgrep 2026-09-24 | Continue CI secret checks |
| `SUPABASE_SERVICE_ROLE` hardcoded values | Not found as literal values | Pattern scan | Keep service role server-only |
| Strava token table exposure (historical) | Closed | Migration `024`; linter ERROR 8→0 (2026-09-10) | **HUMAN:** rotate `STRAVA_CLIENT_SECRET` prophylactically |
| Keystores | Ignored | `.gitignore` `*.keystore`, `keystore.properties` | Never commit upload keystore |
| APK artifacts under `docs/qa/physical/` | Untracked binaries on disk | `git status` | Prefer keep untracked; do not publish upload signing material |
| GitHub CLI auth (this machine) | Unavailable | `gh auth login` required | Visibility re-check PENDING_HUMAN |

## Remediation policy

1. Identify exposure  
2. Rotate credential if it left the trust boundary  
3. Remove from tree if tracked  
4. Document — do **not** rewrite shared git history without explicit owner approval  

## Rotation required (HUMAN)

1. `STRAVA_CLIENT_SECRET` — preventive (no evidence of live token table breach after `024`)  
2. Any Vercel/Supabase keys that ever appeared in chat/screenshots — verify in provider consoles  

## Pass / Fail

| Check | Result |
| --- | --- |
| Env secrets gitignored | PASS |
| No live Stripe/PEM in tracked app source (this scan) | PASS |
| Historical Strava RLS exposure | CLOSED (migration evidence) |
| Prophylactic Strava secret rotation | HUMAN_DECISION_REQUIRED |
| Repository visibility confirmation via API | HUMAN_DECISION_REQUIRED (`gh` not authenticated) |

## Notes

Local env files exist and are correctly ignored. They contain real credentials by design — never copy them into docs, tickets, or the public investor layer.
