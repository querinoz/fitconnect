# Prompt para o agente de programação — implementar o FitConnect Zenith

Assume o papel de engenheiro sénior de produto, UI/UX e implementação full-stack no repositório FitConnect. O objetivo é adaptar o app real ao sistema visual e aos fluxos descritos em `FITCONNECT_ZENITH_IMPLEMENTATION_SPEC.md`, usando `zenith-design-tokens.json` como referência dos tokens e `zenith-tokens.css` apenas como mapa de referência para a implementação web.

## Antes de começar
1. Localiza e lê os documentos de auditoria `docs/audit/FITCONNECT_FULL_CAPABILITY_AUDIT.md`, `PAGES_AND_SCREENS.md`, `FEATURES_INVENTORY.md`, `API_ENDPOINTS.md`, `INTEGRATIONS_INVENTORY.md`, `DATABASE_INVENTORY.md`, `SECURITY_FINDINGS.md`, `TESTS_AND_DEPLOYMENT.md` e `AUDIT_SUMMARY.json`.
2. Regista branch, SHA e `git status --short`. Não mudes de branch nem descartes alterações do utilizador.
3. Inspeciona os tokens e componentes atuais, incluindo `design/tokens/zenith-visual.ts`, `apps/web/app/zenith-canva.css`, `components/landing/zenith/*`, `HeroEliteOs`, rotas web, Compose e SwiftUI quando existam.
4. Usa o poster de referência apenas para a direção estética. As especificações escritas e os contratos atuais do produto prevalecem sobre os erros tipográficos ou elementos ilustrativos do poster.

## Executa o trabalho
- Implementa o design system e as telas reais do inventário, não apenas uma landing page ou imagens estáticas.
- Harmoniza tokens, tipografia, espaçamento, bordas, raios, profundidade, opacidade, motion, responsividade, acessibilidade e estados interativos segundo a especificação.
- Mantém os cinco destinos Feed · Mapa · TRAIN · Ascend · Perfil, salvo se o contrato atual em código indicar outra coisa.
- Faz com que botões, filtros, formulários, rotas e ações usem as APIs, navegação, stores e serviços reais existentes.
- Implementa estados loading/empty/error/unavailable/offline/permission denied e estados de sucesso adequados.
- Nunca inventes métricas, utilizadores, lugares, disponibilidade de marcações, estados de conexão, dados de saúde ou resultados de pagamento. Nunca uses demos como fallback silencioso para produção.
- Preserva login único por email/password e regras de papel/plano. Não enfraqueças autorização, RLS, Firebase identity, endpoints server-side nem limites de dados privados.
- Não adiciona ações vazias, links `#`, timers falsos ou botões decorativos. Se uma ação ainda não é implementável, não a apresentes como funcional; documenta a lacuna e representa corretamente o estado.
- Não introduzas dependências sem necessidade; não faças refactor fora do escopo.
- Não alteres migrations nem dados remotos, não imprimas segredos e não executes deploy.

## Validar
- Executa os testes, lint, typecheck e builds seguros disponíveis nos workspaces afetados.
- Captura screenshots por ecrã em viewports consistentes; no mínimo 390×844 e um viewport desktop adequado à web. Adiciona outros tamanhos suportados.
- Verifica navegação, scroll/safe areas, acessibilidade, reduced motion e overflow.
- Testa interações reais das rotas modificadas; distingue claramente testes executados de não executados.
- Verifica que não existem métricas falsas, pins de demonstração, estados de conexão hard-coded ou botões sem comportamento.

## Relatório obrigatório
Atualiza/cria `docs/design/ZENITH_IMPLEMENTATION_NOTES.md` com branch/SHA inicial e final, ficheiros alterados, telas implementadas, ações ligadas a serviços reais, comandos e resultados de testes, screenshots, integrações não verificadas, limitações e gaps P0/P1/P2. Não faças commit, push, troca de branch ou deploy sem autorização explícita.

Conclui apenas quando a implementação real estiver alinhada com a especificação e as verificações possíveis tiverem sido executadas. Se alguma área não puder ser implementada devido a serviço/credencial/dispositivo ausente, continua nas restantes áreas e documenta precisamente o bloqueio.
