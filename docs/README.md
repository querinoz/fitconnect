# FitConnect documentation map

Release status lives in one file: **[operations/FINAL_PRODUCT_AUDIT.md](operations/FINAL_PRODUCT_AUDIT.md)** (2026-09-25 · release **NOT_READY** · production **NO-GO** · owner blockers H1–H12). It replaces every partial status report. Other documents are either the specs and evidence behind it, or history.

This map links only current documents: CANONICAL, SUPPORTING, QA, INVESTOR and LEGAL. Every non-archived Markdown file (542, including the root files and `design/landing/DIRECTION.md`) has a class and a reason in **[_meta/doc-classification.csv](_meta/doc-classification.csv)**.

- Status words: READY · NOT_READY · BLOCKED · HUMAN_DECISION_REQUIRED (release audit). Older docs also use PASS · FAIL · PENDING_HUMAN · UNVERIFIED · PLANNED · HISTORICAL.
- Engineering evidence (LOCAL_DEMO, emulator, local RLS) does not mean a production PASS.
- ⚠ marks a current doc where some details no longer match the code. The note after it says what changed.
- New doc: add a CSV row, then add a link here if it is current.

## 1. Start here

| Document | Role |
| --- | --- |
| [../README.md](../README.md) | Product entry point. Its status section is dated 2026-09-10; the audit wins where they differ |
| [operations/FINAL_PRODUCT_AUDIT.md](operations/FINAL_PRODUCT_AUDIT.md) | The only release report |
| [../AGENTS.md](../AGENTS.md) | Architecture rules: Strava is never social; Health Connect is the data core |
| [../CLAUDE.md](../CLAUDE.md) | Agent project memory. The body is a May 2026 snapshot |
| [architecture/FITCONNECT_AGENT_CONTEXT.md](architecture/FITCONNECT_AGENT_CONTEXT.md) | Read before changing UI, AI or MCP code |
| [automation/HUMAN_HANDOFF.md](automation/HUMAN_HANDOFF.md) · [automation/AUTONOMOUS_MASTER_TODO.md](automation/AUTONOMOUS_MASTER_TODO.md) · [automation/AUTONOMOUS_WORK_STATE.md](automation/AUTONOMOUS_WORK_STATE.md) | Human handoff, work queue, agent state |
| [../CONTRIBUTING.md](../CONTRIBUTING.md) · [../CHANGELOG.md](../CHANGELOG.md) · [../SECURITY.md](../SECURITY.md) | How to contribute, changelog, vulnerability reporting |

## 2. Architecture

**Decisions (ADRs).** [adr/ADR-001 token unification](adr/ADR-001-token-unification.md) · [ADR-002 token format](adr/ADR-002-token-format.md) · [ADR-004 Windows/PWA](adr/ADR-004-windows-pwa-strategy.md) · [ADR-005 Expo → native Android](adr/ADR-005-expo-to-native-android.md) · [ADR-006 Elite Core in Rust](adr/ADR-006-elite-core-rust.md) · [ADR-007 naming](adr/ADR-007-naming-elite-os-surface.md) · [ADR-008 MapLibre](adr/ADR-008-maps-maplibre.md) · [ADR-009 Supabase Postgres](adr/ADR-009-database-supabase-postgres.md) · [ADR-010 three surfaces](adr/ADR-010-multiplatform-surfaces.md) · [ADR-011 realtime/session ownership](adr/ADR-011-realtime-sync-session-ownership.md) · [architecture/ADR-002 unified identity](architecture/ADR-002-UNIFIED-IDENTITY.md) · [zenith/ADR-001 Zenith architecture](zenith/ADR-001-ZENITH-ARCHITECTURE.md) · [master-plan/18 technology decisions](master-plan/18_TECHNOLOGY_DECISIONS.md) (frozen table, still matches the stack).
Two ADR numbers are used twice: ADR-002 (`adr/` = tokens, `architecture/` = identity) and ADR-001 (`adr/` = tokens, `zenith/` = Zenith). ADR-003 is historical. ADR-006/007/008/010/011 are still *Proposed*.

**Identity and access.** [architecture/IDENTITY_AND_ACCESS.md](architecture/IDENTITY_AND_ACCESS.md) is the canonical contract: every account is an athlete, and Coach is a paid capability. See also [ux/mode-switching.md](ux/mode-switching.md) · [architecture/unified-identity.md](architecture/unified-identity.md) · [security/role-capability-model.md](security/role-capability-model.md) · [auth/P1_AUTH_IDENTITY_FLOW.md](auth/P1_AUTH_IDENTITY_FLOW.md) · [auth/P1_AUTH_ARCHITECTURE.md](auth/P1_AUTH_ARCHITECTURE.md) · [auth/GOOGLE_FIREBASE_SETUP.md](auth/GOOGLE_FIREBASE_SETUP.md) · [auth/HUMAN_AUTH_CONFIGURATION.md](auth/HUMAN_AUTH_CONFIGURATION.md).

**Platform and domains.** [FITCONNECT_PLATFORM_FINAL_ARCHITECTURE](architecture/FITCONNECT_PLATFORM_FINAL_ARCHITECTURE.md) · [FITCONNECT_V10_V11_ARCHITECTURE](architecture/FITCONNECT_V10_V11_ARCHITECTURE.md) · ⚠ [FITCONNECT_INFORMATION_ARCHITECTURE_V12](architecture/FITCONNECT_INFORMATION_ARCHITECTURE_V12.md) (the dock is now Feed · Map · TRAIN · Ascend · Profile) · [UNIFIED_ATHLETE_MODEL](architecture/UNIFIED_ATHLETE_MODEL.md) · [UNIFIED_DEVICE_DATA_PLATFORM](architecture/UNIFIED_DEVICE_DATA_PLATFORM.md) · [TELEMETRY_PIPELINE](architecture/TELEMETRY_PIPELINE.md) · [UNIFFI_ANDROID_TELEMETRY_BRIDGE](architecture/UNIFFI_ANDROID_TELEMETRY_BRIDGE.md) · [REALTIME_SPORTS_INTELLIGENCE](architecture/REALTIME_SPORTS_INTELLIGENCE.md) · [SPORT_DOMAIN_MODEL](architecture/SPORT_DOMAIN_MODEL.md) · [SPORTS_NETWORK](architecture/SPORTS_NETWORK.md) · [ADAPTIVE_TRAINING_ENGINE](architecture/ADAPTIVE_TRAINING_ENGINE.md) · [NUTRITION_DOMAIN_MODEL](architecture/NUTRITION_DOMAIN_MODEL.md) · [NUTRITION_INTELLIGENCE_ENGINE (V10.3)](architecture/NUTRITION_INTELLIGENCE_ENGINE.md) · [AI_AGENT_PLATFORM](architecture/AI_AGENT_PLATFORM.md) · [COACH_PLATFORM](architecture/COACH_PLATFORM.md) · [ZENITH_EXPERIENCE_ENGINE](architecture/ZENITH_EXPERIENCE_ENGINE.md) · [ZENITH_21ST_INTEGRATION_V2](architecture/ZENITH_21ST_INTEGRATION_V2.md) · [AGENT_SKILLS_MATRIX](architecture/AGENT_SKILLS_MATRIX.md) · [FULL_MOBILE_FUNCTION_INVENTORY](architecture/FULL_MOBILE_FUNCTION_INVENTORY.md) (alias: [MOBILE_FUNCTION_INVENTORY](architecture/MOBILE_FUNCTION_INVENTORY.md)).

**Data.** [data/P1_DATA_ARCHITECTURE](data/P1_DATA_ARCHITECTURE.md) · [P1_DATA_CONTRACTS](data/P1_DATA_CONTRACTS.md) · [P1_DATA_MIGRATION](data/P1_DATA_MIGRATION.md) · [P1_DATA_RLS](data/P1_DATA_RLS.md) · [P1_DATA_OFFLINE](data/P1_DATA_OFFLINE.md) · [P1_DATA_REALTIME](data/P1_DATA_REALTIME.md).

**Metrics and Zenith core.** [sports-metrics.md](sports-metrics.md) is the canonical, normative formula spec that `elite-core` implements (draft; needs professional review). See also [zenith/architecture](zenith/architecture.md) · [readiness](zenith/readiness.md) · [recovery](zenith/recovery.md) · [training-load](zenith/training-load.md) · [ai](zenith/ai.md).

**Plans.** [implementation/IMPLEMENTATION_PLAN.md](implementation/IMPLEMENTATION_PLAN.md) · [implementation/OFFLINE_TRAINING_GAP_MAP.md](implementation/OFFLINE_TRAINING_GAP_MAP.md).

## 3. Security

- Current posture, open advisories and owner items (H7, H8): the security rows of [FINAL_PRODUCT_AUDIT](operations/FINAL_PRODUCT_AUDIT.md).
- [security/SECRET_EXPOSURE_AUDIT.md](security/SECRET_EXPOSURE_AUDIT.md) · [security/role-capability-model.md](security/role-capability-model.md) · [auth/P1_AUTH_SECURITY.md](auth/P1_AUTH_SECURITY.md) · [ascend/ASCEND_SECURITY.md](ascend/ASCEND_SECURITY.md) · [../SECURITY.md](../SECURITY.md)
- Evidence behind the RLS and migration chain checks: [qa/ANON_WAS_NOT_READ_ONLY](qa/ANON_WAS_NOT_READ_ONLY.md) · [qa/SERVER_ONLY_GRANT_RECONCILIATION](qa/SERVER_ONLY_GRANT_RECONCILIATION.md) · [qa/MIGRATION_CHAIN_REPRODUCIBILITY](qa/MIGRATION_CHAIN_REPRODUCIBILITY.md) · [qa/PRODUCTION_SCHEMA_RECONCILIATION](qa/PRODUCTION_SCHEMA_RECONCILIATION.md)
- History: the P0-SEC evidence from 2026-08-29 (P0-SEC was re-opened on 2026-09-10) and the dependency snapshots from 2026-09-11/12. See the CSV.

## 4. Design

- **Canonical:** [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) (`--eos-*` tokens) · [design/ELITE_OS_NEU_GLASS.md](design/ELITE_OS_NEU_GLASS.md) (Android neu-glass) · [../design/landing/DIRECTION.md](../design/landing/DIRECTION.md) (public landing)
- Contracts: [design/CROSS_PLATFORM_DESIGN_CONTRACT](design/CROSS_PLATFORM_DESIGN_CONTRACT.md) · [architecture/ZENITH_DESIGN_CONTRACT](architecture/ZENITH_DESIGN_CONTRACT.md) · [architecture/ZENITH_V9_DESIGN_CONTRACT](architecture/ZENITH_V9_DESIGN_CONTRACT.md) · [design-system/ZENITH_CANVA_PARITY](design-system/ZENITH_CANVA_PARITY.md) (current parity numbers: [../design/visual-tests/MATRIX.md](../design/visual-tests/MATRIX.md))
- Mobile: [design/MOBILE_DESIGN_SYSTEM](design/MOBILE_DESIGN_SYSTEM.md) · [MOBILE_REDESIGN_SYSTEM](design/MOBILE_REDESIGN_SYSTEM.md) · [ZENITH_MOBILE_VISUAL_DNA](design/ZENITH_MOBILE_VISUAL_DNA.md) · [ZENITH_VISUAL_CONTRACT_MOBILE](design/ZENITH_VISUAL_CONTRACT_MOBILE.md) · ⚠ [ZENITH_MOBILE_IA](design/ZENITH_MOBILE_IA.md) (the nav lock predates the Map tab)
- System details: [FITCONNECT_SURFACE_SYSTEM](design/FITCONNECT_SURFACE_SYSTEM.md) · [FITCONNECT_LAYOUT_SYSTEM](design/FITCONNECT_LAYOUT_SYSTEM.md) · [FITCONNECT_ACCENT_PERSONALIZATION](design/FITCONNECT_ACCENT_PERSONALIZATION.md) · [INTERACTION_MATRIX](design/INTERACTION_MATRIX.md) · [ELITE_OS_MOTION_LANGUAGE](design/ELITE_OS_MOTION_LANGUAGE.md) · [ELITE_OS_HANDOFF](design/ELITE_OS_HANDOFF.md) · [DECISION-LOG.md](DECISION-LOG.md)
- Brand: [brand/README](brand/README.md) · [00 blueprint](brand/00_BRAND_BLUEPRINT.md) · [01 brand book](brand/01_MASTER_BRAND_BOOK.md) · [02 marketing](brand/02_MARKETING_PLAYBOOK.md) · [03 copy](brand/03_COPY_LIBRARY.md) · [04 website messaging](brand/04_WEBSITE_MESSAGING.md) · [05 store package](brand/05_STORE_PACKAGE.md) · [06 governance](brand/06_BRAND_GOVERNANCE.md) · [07 competitive research](brand/07_COMPETITIVE_RESEARCH.md) · [PT blueprint](brand/pt/00_BLUEPRINT_PT.md)

## 5. Product areas

- **TRAIN and workouts:** [training/SPORT_TRAINING_ENGINE](training/SPORT_TRAINING_ENGINE.md) · [training/SPORT_TRAINING_EVIDENCE](training/SPORT_TRAINING_EVIDENCE.md) · [product/WORKOUT_ENGINE_WAVE2](product/WORKOUT_ENGINE_WAVE2.md) · [WORKOUT_WAVE2_ARCHITECTURE](product/WORKOUT_WAVE2_ARCHITECTURE.md) · [GUIDED_WORKOUT_STATE_MACHINE](product/GUIDED_WORKOUT_STATE_MACHINE.md) · [OFFLINE_WORKOUT_SYNC](product/OFFLINE_WORKOUT_SYNC.md) · [P2_CORE_ARCHITECTURE](product/P2_CORE_ARCHITECTURE.md) · specs in [product/workout-engine/](product/workout-engine/) ([engine](product/workout-engine/WORKOUT_ENGINE_SPEC.md), [exercise](product/workout-engine/EXERCISE_MODEL_SPEC.md), [set](product/workout-engine/SET_MODEL_SPEC.md), [1RM](product/workout-engine/ONE_RM_SPEC.md), [RPE/RIR](product/workout-engine/RPE_RIR_SPEC.md), [progression](product/workout-engine/PROGRESSION_ENGINE_SPEC.md), [muscle load](product/workout-engine/MUSCLE_LOAD_SPEC.md), [import/export](product/workout-engine/IMPORT_EXPORT_SPEC.md))
- **Map, GPS and routes:** [maps/SPORTS_INTELLIGENCE_MAP](maps/SPORTS_INTELLIGENCE_MAP.md) · [product/P2_MAP_ARCHITECTURE](product/P2_MAP_ARCHITECTURE.md) · [P2_GPS_ARCHITECTURE](product/P2_GPS_ARCHITECTURE.md) · [GPS_DATA_CONTRACT](product/GPS_DATA_CONTRACT.md) · [GPS_OFFLINE_SYNC](product/GPS_OFFLINE_SYNC.md) · [ROUTE_VISUALIZATION](product/ROUTE_VISUALIZATION.md) · [ACTIVITY_SYNC_018](product/ACTIVITY_SYNC_018.md)
- **Health data and realtime:** [android/HEALTH_CONNECT](android/HEALTH_CONNECT.md) · [product/HEALTH_CONNECT_CANONICAL_DATA](product/HEALTH_CONNECT_CANONICAL_DATA.md) · [product/REALTIME_CURRENT_ARCHITECTURE](product/REALTIME_CURRENT_ARCHITECTURE.md) · [product/COACH_REMOTE_DATA](product/COACH_REMOTE_DATA.md)
- **Nutrition:** [nutrition/NUTRITION_INTELLIGENCE_ENGINE](nutrition/NUTRITION_INTELLIGENCE_ENGINE.md) · [FOOD_DATA_SOURCES](nutrition/FOOD_DATA_SOURCES.md) · [EVIDENCE_REGISTRY](nutrition/EVIDENCE_REGISTRY.md)
- **ASCEND:** [architecture](ascend/ASCEND_ARCHITECTURE.md) · [domain model](ascend/ASCEND_DOMAIN_MODEL.md) · [XP rules](ascend/ASCEND_XP_RULES.md) · [achievements](ascend/ASCEND_ACHIEVEMENTS.md) · [challenges](ascend/ASCEND_CHALLENGES.md) · [streaks](ascend/ASCEND_STREAKS.md) · [Athlete DNA](ascend/ASCEND_ATHLETE_DNA.md) · [motivation](ascend/ASCEND_MOTIVATION.md) · [map](ascend/ASCEND_MAP.md) · [local demo](ascend/ASCEND_LOCAL_DEMO.md)
- **Social and squads:** [social/FITCONNECT_SOCIAL_ARCHITECTURE](social/FITCONNECT_SOCIAL_ARCHITECTURE.md) · [feed](social/FITCONNECT_FEED_SPEC.md) · [profile](social/FITCONNECT_PROFILE_SPEC.md) · [graph](social/FITCONNECT_SOCIAL_GRAPH_SPEC.md) · [notifications](social/FITCONNECT_NOTIFICATION_SPEC.md) · [gamification](social/FITCONNECT_GAMIFICATION_SPEC.md) · [squad](social/FITCONNECT_SQUAD_SPEC.md) · [roadmap](social/FITCONNECT_SOCIAL_ROADMAP.md) · [squad/SQUAD_OS_MEGA_PROMPT](squad/SQUAD_OS_MEGA_PROMPT.md) (PLANNED)
- **Integrations:** [strava-integration.md](strava-integration.md) · [01-strava-2026.md](01-strava-2026.md) · [integrations/strava-api-analysis](integrations/strava-api-analysis.md) · [integrations/platform-capabilities](integrations/platform-capabilities.md)
- **Reference research:** [product/open-gym-gap-analysis/](product/open-gym-gap-analysis/) ([01](product/open-gym-gap-analysis/01_REFERENCE_FEATURE_INVENTORY.md) · [02](product/open-gym-gap-analysis/02_FITCONNECT_GAP_MATRIX.md) · [03](product/open-gym-gap-analysis/03_PRIORITY_MATRIX.md) · [04](product/open-gym-gap-analysis/04_IMPLEMENTATION_PLAN.md) · [05](product/open-gym-gap-analysis/05_ARCHITECTURE_IMPACT.md) · [final matrix](product/open-gym-gap-analysis/FINAL_FEATURE_MATRIX.md)) · [research/GYMMANE_FEATURE_ANALYSIS](research/GYMMANE_FEATURE_ANALYSIS.md)

## 6. Platforms

- **Web:** [deploy-vercel.md](deploy-vercel.md). Web status is in the audit's WEB row.
- **Android:** [android/README](android/README.md) · ⚠ [ANDROID_ARCHITECTURE](android/ANDROID_ARCHITECTURE.md) (its auth row still cites `SupabaseAuthRepository`, which has been removed) · ⚠ [ANDROID_NAVIGATION_MATRIX](android/ANDROID_NAVIGATION_MATRIX.md) (the routes exist, but the tab column is outdated) · [ANDROID_DEVICE_CENTER](android/ANDROID_DEVICE_CENTER.md) · [ANDROID_LOCAL_DEMO_GUIDE](android/ANDROID_LOCAL_DEMO_GUIDE.md) · [ANDROID_LOCAL_QR_DISTRIBUTION](android/ANDROID_LOCAL_QR_DISTRIBUTION.md) · [android/HUMAN_FINAL_CONFIGURATION](android/HUMAN_FINAL_CONFIGURATION.md) · [android/auth/FIREBASE_AUTH_CONFIGURATION](android/auth/FIREBASE_AUTH_CONFIGURATION.md)
- **Wear OS:** [wear/WATCH_SETUP](wear/WATCH_SETUP.md) · [android/wear/WEAR_ARCHITECTURE](android/wear/WEAR_ARCHITECTURE.md) · [WEAR_SYNC_PROTOCOL](android/wear/WEAR_SYNC_PROTOCOL.md) · [WEAR_GPS_SPEC](android/wear/WEAR_GPS_SPEC.md) · [WEAR_HEALTH_DATA_SPEC](android/wear/WEAR_HEALTH_DATA_SPEC.md) · [WEAR_EMULATOR_SETUP](android/wear/WEAR_EMULATOR_SETUP.md) · [WEAR_PRODUCT_GAP_ANALYSIS](android/wear/WEAR_PRODUCT_GAP_ANALYSIS.md) · [architecture/KMP_WEAR_ARCHITECTURE](architecture/KMP_WEAR_ARCHITECTURE.md) · [architecture/WATCH_MOBILE_SYNC](architecture/WATCH_MOBILE_SYNC.md) · [product/WEAR_CURRENT_ARCHITECTURE](product/WEAR_CURRENT_ARCHITECTURE.md)
- **iOS:** [architecture/FUTURE_IOS_ARCHITECTURE](architecture/FUTURE_IOS_ARCHITECTURE.md). The build is blocked until the owner builds on macOS (H5).

## 7. Operations, QA and release

- **Release:** [operations/FINAL_PRODUCT_AUDIT](operations/FINAL_PRODUCT_AUDIT.md) · [launch-checklist.md](launch-checklist.md) (PLANNED, not a GO) · [ROLLBACK.md](ROLLBACK.md) · [HUMAN_FINAL_CONFIGURATION.md](HUMAN_FINAL_CONFIGURATION.md) · [automation/CI_YML_PENDING](automation/CI_YML_PENDING.md) · [automation/AUTONOMOUS_DECISIONS](automation/AUTONOMOUS_DECISIONS.md)
- **Current QA:** [qa/RELEASE_E2E](qa/RELEASE_E2E.md) · [qa/TEST_DEBT](qa/TEST_DEBT.md) · [qa/RELEASE_GATE_COVERAGE](qa/RELEASE_GATE_COVERAGE.md) · [qa/CI_ROOT_CAUSE_ANALYSIS](qa/CI_ROOT_CAUSE_ANALYSIS.md) · [qa/LIGHTHOUSE_PERFORMANCE_ANALYSIS](qa/LIGHTHOUSE_PERFORMANCE_ANALYSIS.md) · [qa/LIGHTHOUSE_ROOT_CAUSE](qa/LIGHTHOUSE_ROOT_CAUSE.md) · [qa/P2_MAP_E2E](qa/P2_MAP_E2E.md) · [qa/AUTONOMOUS_FINAL_REPORT](qa/AUTONOMOUS_FINAL_REPORT.md) · [product/WORKOUT_TEST_MATRIX](product/WORKOUT_TEST_MATRIX.md) · [ascend/ASCEND_TEST_PLAN](ascend/ASCEND_TEST_PLAN.md) · [auth/P1_AUTH_REAL_DEVICE_TEST](auth/P1_AUTH_REAL_DEVICE_TEST.md) · [qa/screenshots/](qa/screenshots/README.md)
- **Reporting tooling:** [phase-17/WHATSAPP_SETUP](phase-17/WHATSAPP_SETUP.md), used by `scripts/reporting/send-whatsapp.mjs`

## 8. Investor

Start at **[investor/README.md](investor/README.md)**, the index of the investor folder, the Gamma paste source and the owner decisions (H6 mailbox/domain, H9 fundraising/cap table/legal). Also: [business/](business/) ([business model](business/BUSINESS_MODEL.md) · [market](business/MARKET_ANALYSIS.md) · [traction](business/TRACTION.md) · [financial model](business/FINANCIAL_MODEL.md) · [funding](business/FUNDING_STRATEGY.md) · [cap table](business/CAP_TABLE.md) · [third-party services](business/THIRD_PARTY_SERVICES.md)) · [investor-readiness/](investor-readiness/) ([current state](investor-readiness/01-current-state-audit.md) · [release baseline](investor-readiness/02-release-baseline.md) · [human decisions](investor-readiness/HUMAN_DECISIONS_REQUIRED.md) · [public/private boundary](investor-readiness/PUBLIC_PRIVATE_BOUNDARY.md)) · [roadmap/INVESTOR_PRODUCT_ROADMAP](roadmap/INVESTOR_PRODUCT_ROADMAP.md). Users, revenue and traction are **NOT YET MEASURED**.

## 9. Legal, privacy and IP

- Privacy: [legal/DATA_PRIVACY_AUDIT](legal/DATA_PRIVACY_AUDIT.md) (engineering view; legal review pending) · [product/GPS_PRIVACY](product/GPS_PRIVACY.md) · [product/MAP_PRIVACY](product/MAP_PRIVACY.md) · [social/FITCONNECT_PRIVACY_SPEC](social/FITCONNECT_PRIVACY_SPEC.md) · [android/wear/WEAR_PRIVACY_MODEL](android/wear/WEAR_PRIVACY_MODEL.md)
- Licences: [legal/THIRD_PARTY_COMPONENT_MATRIX](legal/THIRD_PARTY_COMPONENT_MATRIX.md) · [architecture/REFERENCE_LICENSE_REGISTRY](architecture/REFERENCE_LICENSE_REGISTRY.md) · [ip/OPEN_SOURCE_REGISTER](ip/OPEN_SOURCE_REGISTER.md) · [ip/OPEN_SOURCE_RISK_REPORT](ip/OPEN_SOURCE_RISK_REPORT.md) · [product/open-gym-gap-analysis/06_LICENSE_ANALYSIS](product/open-gym-gap-analysis/06_LICENSE_ANALYSIS.md)
- IP: [ip/IP_ASSET_REGISTER](ip/IP_ASSET_REGISTER.md) · [IP_RISK_REGISTER](ip/IP_RISK_REGISTER.md) · [SOFTWARE_OWNERSHIP](ip/SOFTWARE_OWNERSHIP.md) · [DESIGN_OWNERSHIP](ip/DESIGN_OWNERSHIP.md) · [DIGITAL_ASSET_REGISTER](ip/DIGITAL_ASSET_REGISTER.md) · [BRAND_REGISTER](ip/BRAND_REGISTER.md) · [BRAND_AND_TRADEMARK_CHECKLIST](ip/BRAND_AND_TRADEMARK_CHECKLIST.md) · [TRADE_SECRET_CLASSIFICATION](ip/TRADE_SECRET_CLASSIFICATION.md) · [TRADE_SECRET_REGISTER](ip/TRADE_SECRET_REGISTER.md)
- Terms and privacy pages live in the web app (`/terms`, `/privacy`). The trademark search and filing are an owner decision (H9).

## 10. Historical, obsolete and archived

These documents are not linked above. Use [_meta/doc-classification.csv](_meta/doc-classification.csv) to find them and see why each was classified.

| Class | Count | What it covers |
| --- | --- | --- |
| HISTORICAL | 275 | Status reports dated before 2026-09-20, plus files with a HISTORICAL/SUPERSEDED banner. The largest groups: [audit/](audit/) (46, 2026-09-02..07), [qa/](qa/) cycle outputs including `qa/cowork/` and `qa/ultimate/`, [master-plan/](master-plan/) (frozen 2026-08-20; the root README still links it), `release/` V10–V12 status, `architecture/ZENITH_*` reports, [phase-17/](phase-17/) |
| OBSOLETE | 4 | The code no longer has what these describe: [03-ux-m3-expressive.md](03-ux-m3-expressive.md) (old tabs and `EliteTrainFab`), [architecture/entitlements.md](architecture/entitlements.md) (coach-only plan), [qa/unified-identity-qa.md](qa/unified-identity-qa.md) (coach-only accounts), [architecture/APPS_MOBILE_DEPENDENCY_AUDIT.md](architecture/APPS_MOBILE_DEPENDENCY_AUDIT.md) (`apps/mobile` is archived) |
| ARCHIVE | 17 | Stubs that point into [archive/](archive/): `phase-00`…`phase-16`, `phase-13r` READMEs, root `AGENT_PROGRESS.md` |
| DUPLICATE | 0 | `investor/README.md` was byte-identical to `investor/GAMMA_PASTE.md` and was rewritten as an index on 2026-09-25 |

The full archives, which are not classified here, are [archive/](archive/) and `../_archive/`. Six byte-identical copies of `docs/qa`, `docs/security` and `docs/automation` files sit in `../Claude outputs/`. The docs copies are the originals, and cleanup is on the owner's list in the audit.
