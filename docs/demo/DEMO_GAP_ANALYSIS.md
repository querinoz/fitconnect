# DEMO Gap Analysis — baseline

Top 10 DEMO gaps (priority order):
1. No separate DEMO environment: no DEMO Supabase project, no DEMO Firebase project, no `environment`/tenant column (0 matches); DEMO_MODE flags live in the prod codebase pointing to the same backend.
2. No investor/persona demo accounts (only `admin@fitconnect.com`), no access instructions, no reset.
3. No coherent synthetic dataset (profiles, posts, comments, likes, training history, sleep/HRV series, bookings) in a DEMO DB; `supabase/seed.sql` / `prisma/seed.ts` not validated for demo narrative.
4. No licensed/curated media (photos/videos) for Feed, spots, coaches.
5. Wearables (Garmin/WHOOP/Oura/Polar) only simulated on Android with no explicit "SIMULADO" labelling across web+Android; web shows catalog only.
6. Persona AI runs offline without LLM key; voice (ElevenLabs) unconfigured; MCP demo not wired to UI.
7. Map basemap tiles not rendering on Android (dark background); spot photos/ratings/webcams sparse (webcam key missing).
8. Payments: Stripe test keys present but price IDs absent; no end-to-end test checkout evidence.
9. Marketplace/booking dual data model; coach Android repo in-memory; coach rail still shows legacy "Dashboard".
10. Web typecheck failing + no E2E/visual run; Zenith design consistency across 64 pages not verified.

Other: live session needs LiveKit; Ascend triple source; iOS unverifiable.
