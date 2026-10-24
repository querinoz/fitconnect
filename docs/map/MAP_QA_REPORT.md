# QA do mapa desportivo — 2026-10-24

| Verificação | Resultado |
|---|---|
| `tsc --noEmit` (apps/web, PC) | PASS |
| vitest `lib/spots` + `components/map` (PC) | 43/43 PASS (inclui 18 testes novos: mapeamento das 43 modalidades, normalize/dedupe, importador com retry/checkpoint, review/report, sanitização EXIF/SVG/tamanho, webcams sem chave/429/vazio/offline/OK, direções, query parametrizada, extras de criação) |
| vitest completo (PC) | 1218 pass / 3 fail / 11 skipped — falhas em `tokens-sync.test.ts` (glowVolt, glowIris) e `menu-parity.test.ts`, ficheiros fora deste trabalho, com alterações de outro agente por fazer commit na altura |
| `next lint` (dirs alterados) | Sem erros; 1 aviso pré-existente em `sports-intelligence-map.test.tsx` |
| `git diff --check` | PASS |
| Chain check de migrações (PGlite, box) | 39/39 PASS (antes 26/27: a verificação anon falhava por causa do seed 042) |
| Rollback 044 → reaplicar → reaplicar | 1509 → 1490 linhas públicas; idempotente |
| Importação PT (9 regiões, local) | apply #2: 0 inseridos / 0 atualizados em todas as regiões; dry-run contra a base: 0/0 escritas |
| Playwright E2E | NÃO EXECUTADO |
| Capturas de ecrã | Ver relatório final (dependem de base local + dev server) |
| iOS | NOT_VERIFIED |
