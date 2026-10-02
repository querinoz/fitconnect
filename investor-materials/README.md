# Investor materials (local packaging)

**CLASSIFICATION guide**

| Path | Level | Commit to git? |
| --- | --- | --- |
| `public/` | PUBLIC screenshots, one-pager PDF exports | Optional (no secrets) |
| `pitch/` | Deck sources | Prefer private storage; OK in private repo if no secrets |
| `data-room/` | CONFIDENTIAL diligence | Prefer **outside** git — use secure data-room provider |
| `internal/` | HIGHLY CONFIDENTIAL founder notes | Never push; keep local or vault |

Sensitive financials, cap table, contracts, and credentials must **not** live in the application source tree for distribution.

Canonical markdown frameworks live under `docs/investor/`, `docs/business/`, `docs/ip/`.

Version: 1.0 · 2026-09-24
