# FITCONNECT™ / ZENITH — relatório final (pt-PT)

Data: 2026-12-08. Branch: `cursor/zenith-glass-system-20de`, a partir de `feat/zenith-complete-redesign-2026` em `102b8301` («harden Playwright teardown and retries under workers=2»). Este checkout está 51 commits à frente do `main` local. Produção: **NO-GO**.

## 1. Estado real

O redesign ZENITH neste branch já tinha shell, rail, módulos, vidro experimental e e2e documentado como incompleto (`docs/automation/ZENITH_HANDOFF.md`: refs 1–5 parciais, produção NO-GO). A captura do dono em `/achievements` mostrava três defeitos: um contorno branco em ampulheta sobre a barra lateral, o item «Sessões» cortado debaixo de Command, e o miolo preso em «CHECKING COACH ACCESS» com uma conta de atleta.

A ampulheta era o `clip-path` + traço SVG (`RAIL_WAIST_PATH`, cintura 0.38/0.62) pintado por cima da lista. O texto «CHECKING COACH ACCESS» só existe no `CoachGate`, montado pelo layout `/coach/*`. A transição de rota usava `AnimatePresence mode="wait"`, que pode manter o ecrã anterior depois de o URL mudar. O gate, enquanto não estava `allowed` — incluindo a recusa — substituía a página por um loader a 100dvh sem tempo limite.

## 2. O que já estava correcto

- Cadeia Firebase → `identity_profiles` → `user_roles` e migração 016 presentes no branch (não foram alteradas).
- Tokens Floor `#070B14`, Voltline `#C8FF00`, Iris `#6C63FF`, Telemetry `#3CD7FF` em `packages/design-tokens` e no CSS `--eos-*`.
- Readiness em falta já usava o estado MISSING no Ascend, não um zero inventado.
- Wear já fixava a primária em Voltline para o Material You não a substituir.
- `DEMO_MODE` só é verdadeiro com a string `"true"`.

## 3. O que faltava

Vidro coerente em todas as rotas sem cortar a navegação; o gate de coach a não bloquear rotas de atleta; a escada de movimento do brief (120/160/220/280/320); scrim para contraste; fallback sem `backdrop-filter` e com `prefers-reduced-transparency`; o mesmo vocabulário em Compose e SwiftUI. Golden Master ≤ 0.05, builds nativos, Figma/Canva e uma auditoria de claims da landing não estavam fechados.

## 4. O que foi corrigido

- Rail: removidos o clip e o traço. Placa `.fc-glass-chrome`, lista em fluxo normal (`shrink-0` no topo e no rodapé, scroll só na navegação).
- Gate: `coachGateApplies` é falso fora de `/coach` e `/coach/*`. Tempo limite 6s → erro com repetir e voltar a Conquistas. Atleta em `/coach/dashboard` foi observado a chegar a `/profile/coach` sem spinner infinito.
- Transição de rota: `popLayout`, 280ms, ease de entrada do sistema. Já não espera que a saída do ecrã anterior termine.
- XP do Ascend: `totalXp` ausente não é forçado a 0. Um 0 numérico com fonte `memory` continua a ser 0 real.
- Typecheck: `CoachesDirectory` saiu do módulo `page.tsx` (o Next não admite esse export). O teste importa o componente novo.

## 5. O que foi implementado

Sistema de vidro reutilizável: `GlassSurface`, classes `.fc-glass` (cartões, sem blur, scrim Floor 78%) e `.fc-glass-chrome` (rail, nav, barra; um blur de 18px). Atmosfera com três radiais (Voltline, Iris, Telemetry) sobre `#070B14`, sem `filter: blur`. Cartões `.zenith-card` / bento / `.eos-glass` passam por essa matéria, por isso os ecrãs que já usavam esses cartões (Feed, TRAIN, Ascend, mapa, perfil, definições, nutrição, inbox, etc.) herdam o material sem um ficheiro por rota. Landing: glows alinhados aos tokens; o teal `#00DDB4` e o ciano `#00BFFF` saíram dos blobs, orbes e aurora. Android: fill dos cartões Zenith em scrim Floor. Wear: secundária Iris. iOS: `GlassCard` com material e scrim, e redução de transparência. watchOS: fundo Floor.

Orçamento de blur: cartões não fazem `backdrop-filter` (a lista não empilha blurs). No telemóvel a barra inferior é o blur; no desktop o rail e a nav. `prefers-reduced-transparency` e a ausência de `backdrop-filter` caem para `--eos-carbon`.

## 6. Ficheiros

Web: rail, gate, transição, `glass-surface.tsx`, `ascend-experience.tsx`, `elite-floating-nav.tsx`, `admin-shell.tsx`, `landing-canvas.tsx`, `spot-floating-window.tsx`, `feed-tabs.tsx`, `coaches/page.tsx`, `components/marketplace/coaches-directory.tsx`, CSS `elite-os.css`, `zenith-depth.css`, `zenith-canva.css`, `globals.css`, `tokens.css`. Tokens: `packages/design-tokens/motion.ts`, `packages/zenith-os/src/motion.ts`, `EliteSurfaceTokens.kt` (gerado). Nativo: `ZenithSpec.kt`, `WearTheme.kt`, `GlassCard.swift`, `FitConnectWatchApp.swift`. Prova: `qa/evidence/zenith-glass-2026/*.png`. Documentos: este ficheiro e `docs/ZENITH_GLASS_STATUS_MATRIX.md`.

## 7. Migrações

Nenhuma. A migração 016 não foi editada.

## 8. APIs

Nenhuma rota nova. O gate continua a ler `GET /api/v1/identity/me`. O Ascend continua em `GET /api/v1/ascend/progression`.

## 9. Integrações de dispositivos

Não houve integração nova. Estados NOT_CONNECTED / MISSING visíveis no painel e no TRAIN («Sem ligação», «Sem dados»).

## 10. Integrações de saúde

Não validadas em dispositivo. O copy do painel diz que a recuperação fica vazia até haver Health Connect ou outro adaptador.

## 11. Persona

O botão Persona no rail mantém-se e abre a folha existente. Leo/Maya como camada completa do brief (intenção, memória, ferramentas, voz) não foi fechado.

## 12. Memória

Sem alteração de modelo. A fonte `memory` do Ascend em demo é a persistência em memória do servidor local, não a memória da Persona.

## 13. Voz

NOT_VALIDATED. Não há TTS/STT novo.

## 14. Online

NOT_VALIDATED para clima, transporte e pesquisa. O mapa mostrou tiles OpenFreeMap e a mensagem «Dados de spots indisponíveis. A base de dados não respondeu.» (`DATABASE_URL` ausente).

## 15. Offline

Sem alteração. O banner e a fila existentes continuam.

## 16. MCP / ferramentas

Sem ferramentas novas. O LLM continua sem SQL directo (não foi aberto um caminho novo).

## 17. Permissões

O gate de coach não trata o papel no cliente como licença. A decisão continua a ser `admin` ou `coach.entitled` vindos do servidor.

## 18. Spots / mapa

O mapa abre, com aviso honesto quando a base não responde. Não foram inventados spots.

## 19. Clima

Ausente, como no audit. Não foi simulado.

## 20. Transporte

Ausente. Não foi simulado.

## 21. Vídeo

Sem gravação de treino nem pose. NOT_VALIDATED.

## 22. SOS

Sem máquina de estados nova. NOT_VALIDATED. O LLM não foi ligado a um controlador de emergência.

## 23. Figma

NOT_VALIDATED.

## 24. Canva

NOT_VALIDATED. O link do brief não foi comparado fotograma a fotograma.

## 25. Golden Master

NOT_VALIDATED. Não houve captura/comparação Feed, Mapa, TRAIN, Ascend com limiar estrutural ≤ 0.05.

## 26. Acessibilidade

Scrim `--eos-glass-scrim` (Floor a 78%) por baixo do texto nos vidros. Reduced motion já zerava as durações CSS; o botão primário também perde a transição. Reduced transparency troca o vidro por carbono. Contraste medido por ferramenta (axe) nesta passagem: não corrido. O rail mantém nomes acessíveis (Persona, Command, Profile).

## 27. Segurança

Sem migração, sem segredo no cliente, sem segundo sistema de autenticação. As capturas são LOCAL_DEMO. Isso não é prova de produção.

## 28. Testes (números reais)

- `tsc --noEmit` em `apps/web`: exit 0.
- `node scripts/generate-kotlin-tokens.mjs --check`: OK.
- Vitest: `authenticated-nav` + `coach-gate` + `zenith-motion-contract` + `tokens-sync` = 113 passou / 0 falhou (corrida anterior, 4 ficheiros).
- Vitest depois do Ascend e do gate: `ascend-experience` 1, `coach-gate` + nav + motion incluídos na corrida de 13, mais `coaches-directory` 1. Todos passaram na última corrida de cada ficheiro.
- Playwright completo, lint `next lint`, Lighthouse, Golden Master, Android, Wear, iOS, watchOS: **não corridos**. Não contar como PASS.
- Health `GET /api/health` com `NEXT_PUBLIC_DEMO_MODE=true`: 200, auth «demo mode (LOCAL_DEMO)», database degraded (`DATABASE_URL` not set), Stripe degraded.

## 29. Dispositivos reais

NOT_VALIDATED. Nenhum telefone, relógio, HealthKit ou Health Connect.

## 30. Validação de produção

**NO-GO.** Motivos: demo ligado nas capturas; base de dados ausente; sem build de produção `DEMO_MODE=false` inspeccionado; Playwright completo, Lighthouse e Golden Master não corridos; Persona/SOS/clima/transporte/BLE incompletos; o cartaz de Programas ainda usa o catálogo local; nativos deste commit NOT_VALIDATED. A escala `brand` e o `--volt-500` deixaram de ser teal nesta passagem (ver secção das rotas).

## 31. Bloqueios

- Sem Xcode, sem dispositivo, sem `DATABASE_URL`, sem chaves Firebase/Stripe/Geoapify neste sandbox.
- Skills de filme (cinetic, Remotion, huashu, motionmaxxing, anidoodle, scroll-world, reanimate) não produzem o shell da app. Não foram usadas para gerar um vídeo.
- `mg-styles-15`, Manim, three.quarks, react-postprocessing, Tweakpane, EffectCraft, Openverse, librosa e WhisperX não estão neste ambiente. Não foram instalados (não entram no bundle). FFmpeg existe via Playwright/ffmpeg-static e não foi usado para um filme. Blender no repo (skills `.cursor/skills/blender-*`) não foi executado: não há malha 3D a entregar no produto.

## 32. NOT_VALIDATED

iOS, watchOS, Android e Wear em runtime; Golden Master; Figma; Canva; Lighthouse; lint completo; e2e Playwright desta branch; bundle de produção; RLS ao vivo; dispositivos; o scaffold untracked do dono (ver abaixo).

## 33. Próxima acção humana

1. Não fazer merge para produção. Rever o PR contra `feat/zenith-complete-redesign-2026`.
2. Correr `pnpm --filter @fitconnect/web test:e2e` e o Golden Master (Feed, Mapa, TRAIN, Ascend, delta ≤ 0.05).
3. `:app:assembleDebug` e `:wear:assembleDebug`. Xcode só numa máquina com o SDK.
4. Diff manual de `D:\fitconnect\src\styles\design-tokens\css.css` contra `packages/design-tokens` e `apps/web/app/elite-os.css`. Não adicionar o `tailwind.config.js` / `postcss.config.js` da raiz: o `content` aponta a `./src/**`, que não é o `apps/web`. Se houver uma cor de vidro que falte, portá-la para os tokens canónicos.
5. O acento Voltline está travado. Produção só com `NEXT_PUBLIC_DEMO_MODE=false`, Firebase, Supabase e RLS verificados. Até lá, NO-GO.

## Rotas (segunda passagem, 2026-12-08)

Capturas em `qa/evidence/zenith-glass-2026/routes/` a 1440 e 390. O «antes» desta passagem é o vidro do PR #12 (capturas na pasta pai). O material é o shell partilhado mais a escala `brand` agora Voltline. Nenhuma rota fica DONE no sentido de um compósito novo desenhado pixel a pixel.

| Rota | STATUS | Nota |
|---|---|---|
| Dashboard `/dashboard` | PARTIAL | Shell de vidro. Capturas 1440 e 390. |
| Feed `/feed` | PARTIAL | Rail de vidro, coluna editorial. |
| Mapa `/map` | PARTIAL | Tiles reais; spots indisponíveis sem base de dados. |
| TRAIN `/train` | PARTIAL | Cartões de vidro, CTA Voltline. |
| Ascend `/ascend` e Conquistas `/achievements` | PARTIAL | Readiness MISSING. Sem spinner de coach. |
| Sessões `/sessions` | PARTIAL | Herda o shell. |
| Comunidade `/community` | PARTIAL | Herda o shell. |
| Descobrir `/discover` | PARTIAL | A grelha pública já não lista `TRAINERS` fictícios. Filtros continuam. |
| Programas `/programs` | PARTIAL | Contagem e badge passaram a NOT_VERIFIED / NOT A LIVE CATALOGUE. O cartaz de destaque ainda usa o catálogo local. |
| Treinadores `/trainer` | PARTIAL | Página de marketing; não foi esvaziada nesta passagem. |
| O meu coach `/my-coach` | PARTIAL | Herda o shell. |
| Coaches `/coaches` | PARTIAL | Diretório que pede a API, não os fixtures. |
| Inbox, Notificações | PARTIAL | Herdam o shell. |
| Perfil, Perfil de coach | PARTIAL | Herdam o shell. Atleta no perfil de coach não fica no spinner. |
| Dispositivos `/settings/wearables` | PARTIAL | Copy de ligação real, sem credenciais. |
| Definições, Privacidade, Ajuda | PARTIAL | Herdam o shell. |
| Persona, Command | PARTIAL | Folha e paleta abertas em `persona-1440.png` e `command-1440.png`. |
| Onboarding, sign-in | PARTIAL | Banner LOCAL_DEMO visível. |
| Landing `/` | PARTIAL | Métrica «318» passou a NOT_VERIFIED nas 6 línguas. Glows nos tokens. |
| Pricing `/pricing` | PARTIAL | A página usa o preço de billing. O bloco antigo `$49` / `$199` deixou de publicar uma segunda tarifa. |

## CI desta passagem

No commit `be114dbe`, o job Lint · typecheck falhou: `useDemoMemoryReactions` era lido como Hook do React dentro de funções que não são componentes, e `fadeIn` ficou por usar. Corrigido (renomear para `demoMemoryReactions`, remover o binding). `pnpm lint` local: exit 0. `tsc --noEmit`: exit 0. Android assembleDebug desse commit tinha **success** no GitHub; este commit seguinte ainda não foi montado aqui. iOS simulator estava in progress. Preview Vercel estava Building. Golden Master Feed/Map/TRAIN/Ascend com limiar ≤ 0.05: **não existe harness**; `visual-regression.spec.ts` cobre landing/pricing/discover com 0.08–0.1 e não foi corrido. Playwright completo: **não corrido** nesta passagem (o dev server caiu a meio das capturas). Lighthouse: **não corrido**.

## Skills

| Skill | No zip / ambiente | Uso |
|---|---|---|
| motion-design | Sim, lida | Escada, ease de entrada/saída, sem overshoot, só transform/opacidade, camada ambiente estática |
| design-taste-frontend | Sim, lida | Bordo 1px, highlight interno, scrim, sem blur em listas, sem emoji |
| impeccable | Sim, lida (registo produto) | Contraste no vidro, redução de transparência. Iris fica como glow de marca, não como acento primário |
| cinetic, remotion-*, huashu-art-motion, motionmaxxing, anidoodle, scroll-world, reanimate | Sim, lidas o suficiente para ver que são filmes ou clonagem | Não aplicadas. Um filme não fecha o redesign da app |
| mg-styles-15, Manim, three.quarks, react-postprocessing, Tweakpane, EffectCraft, Openverse, librosa, WhisperX | Ausentes | Não usadas |
| blender-skills, FFmpeg | Parcialmente no ambiente | Não usadas nesta entrega |

O zip foi extraído para `/tmp/fc-skills` e não entrou no git.

## Capturas (depois)

`qa/evidence/zenith-glass-2026/`: `achievements-1440.png`, `achievements-mobile.png`, `feed-1440.png`, `dashboard-1440.png`, `train-1440.png`, `map-1440.png`, `profile-1440.png`, `landing-1440.png`, `coach-as-athlete.png`.

A captura «antes» é a do dono (ampulheta branca, Sessões cortada, spinner «CHECKING COACH ACCESS» em `/achievements`). Não foi recriada: o código que a produzia foi o ponto de partida e foi alterado antes de haver browser neste sandbox.
