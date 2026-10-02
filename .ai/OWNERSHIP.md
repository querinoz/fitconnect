# OWNERSHIP

One owner per path. Overlaps are decided by A00 (Orchestrator). Never implement the same abstraction twice.

| Agent | Domain | Owns (write) | Reads |
| --- | --- | --- | --- |
| A00 | Orchestrator / CTO | `.ai/**` | everything |
| A01 | Architecture + repository | root config, `turbo.json`, `pnpm-workspace.yaml`, `package.json` (root), `.gitignore`, `.gitattributes`, `packages/{config,utils,types}` | all |
| A02 | Design system + Figma | `design/**`, `packages/design-tokens/**`, `apps/web/app/{elite-os,zenith-canva,globals}.css`, `apps/web/tailwind.config.ts`, `apps/web/components/elite-os/**`, Figma file `ZynrYiAZztfSagbTQZotFA` | reference PNGs (read-only) |
| A03 | Web + landing | `apps/web/app/(marketing)/**`, `apps/web/components/{marketing,landing*,shell}/**` | design tokens |
| A04 | Android | `android/{app,athlete,coach,design-ui,foundation,shared,...}/**` (not `wear`) | `packages/design-tokens` |
| A05 | iOS + WearOS | `iosApp/**`, `android/wear/**` | tokens |
| A06 | Backend + DB + security | `supabase/**`, `prisma/**`, `apps/web/app/api/**`, `apps/web/lib/{auth,api,db,persistence,security}/**`, `scripts/db-*.mjs` | all |
| A07 | Map + sports intelligence | `apps/web/components/map/**`, `apps/web/lib/spots/**`, `packages/maps/**`, Android map screens (with A04) | spot migrations (A06 writes SQL) |
| A08 | AI + MCP | `apps/web/lib/{ai,mcp}/**`, `packages/ai/**`, `apps/web/app/api/v1/{ai,mcp}/**` | all data domains |
| A09 | Training + nutrition + progression | `apps/web/components/train/**`, `apps/web/lib/{train,sport-intelligence,sports-intelligence,nutrition,progression}/**`, `apps/web/components/dashboard/ascend/**` | spots, readiness |
| A10 | Social + profile + UX | `apps/web/components/community/**`, `apps/web/app/(app)/{feed,profile,settings}/**` | tokens |
| A11 | QA / visual / a11y / perf | `apps/web/tests/**`, `scripts/visual-*.mjs`, `design/visual-tests/**`, `maestro/**`, `qa/**` | all |
| A12 | Docs + investor | `docs/**`, `README.md`, `CHANGELOG.md`, `investor-materials/**` | all |
| A13 | Integration + release | release tags, `.github/workflows/**` | all |

Shared abstractions and their single home:

| Abstraction | Home | Do not duplicate in |
| --- | --- | --- |
| Colors / type / radius / motion | `packages/design-tokens` → `--eos-*` (`elite-os.css`); Zenith layer measurements in `zenith-canva.css` (hues alias `--eos-*`) | components, Kotlin (generate via `pnpm tokens:kotlin`) |
| Sport registry (SPORT → GROUP → SPORT) | `apps/web/lib/sport-intelligence/sport-registry.ts` | map, train, nutrition |
| Sport selector UI | `components/train/zenith-sport-selector.tsx` | — |
| Today's session | `lib/train/use-today-sport-engine.ts` (client) · `GET /api/v1/training/today` (server) | feed, ascend (consume, never recompute) |
| Spots | `training_spots` + `training_spots_public` view · `lib/spots/repository.ts` | `lib/social/sports-network.ts` (legacy in-memory — consolidate) |
| Rings / section headers / sheets / spot card | `components/elite-os/zenith-{ring,section,sheet}.tsx`, `components/map/zenith-spot-card.tsx` | Stitch* primitives (legacy) |
