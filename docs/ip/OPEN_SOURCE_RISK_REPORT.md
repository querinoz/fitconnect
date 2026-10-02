# Open Source Risk Report

**VERSION:** 1.0 · **DATE:** 2026-09-24 · **LEGAL_REVIEW_REQUIRED**

## Process
1. Export dependency licenses (pnpm / Gradle)
2. Flag GPL/AGPL/SSPL and unknown licenses
3. Confirm attribution files for NOTICE requirements
4. Do not random-replace dependencies

## Known posture (high level)
- App is MIT-licensed at root (LICENSE) — does not override dependency obligations
- Next.js / React ecosystem mostly permissive — still verify lockfile
- MapLibre, etc. — confirm license text in notices

## Status
IN REVIEW — automated full matrix PENDING_RUN this session.
