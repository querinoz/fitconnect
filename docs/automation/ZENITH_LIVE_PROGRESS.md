# Zenith live progress

Updated: 2026-12-08. Branch `feat/zenith-complete-redesign-2026`. Production remains NO-GO.

| Field | Value |
|---|---|
| Phase | 3 Global UI, in progress. Phases 1 and 2 stay closed |
| Completed | Desktop dashboard inside the app shell shows the activity map, quick actions, and profile column. The hero bell opens the notification sheet. The demo Strava activity list stays out of the shell |
| Tool in use | Vitest on the dashboard tests, and the existing web dev server on port 3001 |
| Last commit | This file ships with the dashboard chrome commit |
| Tests | `athlete-os-dashboard` and `dashboard-shell`: 3/3. Full monorepo suite not run in this block |
| Problems | Readiness API still fails locally because the database host is unreachable. Missing biometrics stay missing. `gh` is not authenticated. Node is not `.nvmrc` 22 |
| Preview | Local `http://localhost:3001/dashboard?demo=athlete` at 1440×900. No production deploy |
| Next | Help and settings pages that are still a single phone column, then Phase 4 motion on the existing tokens |

Screenshots for this block: desktop dashboard with the map, sessions, and the actions column.
