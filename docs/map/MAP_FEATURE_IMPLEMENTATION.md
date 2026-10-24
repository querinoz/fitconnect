# Mapa desportivo — implementação

## Dados
- Migração `044_spots_community_and_import.sql` (só local; não aplicada em nenhuma base alojada): estende `training_spots` com proveniência (`source_provider`, `external_id`, `source_tags`, `import_batch_id`, `last_seen_at`, `source_status`), `merged_into`, `indoor`, dificuldade (sistema + valor), morada, website e `like_count`. Acrescenta `training_spot_sports` (multi-modalidade, origem SOURCE/USER/MODERATOR) e as tabelas só de servidor `training_spot_likes`, `training_spot_reviews` (0–5 + comentário ≤280, uma por utilizador), `training_spot_photos` e `spot_import_batches`. Triggers recalculam a média (NULL sem avaliações) e os contadores. A view `training_spots_public` é recriada com `security_invoker`.
- As cópias por modalidade do seed 042 são fundidas numa linha canónica (arquivadas, não apagadas).

## API (`/api/v1/spots/…`)
`GET /` (filtros bbox, sport, indoor, minRating, type, access, q, paginação ≤500) · `GET /sports` · `GET [id]/community` · `POST|DELETE [id]/like` · `PUT|DELETE [id]/review` · `GET [id]/reviews?cursor=` · `GET|POST [id]/photos` · `GET|DELETE photos/[photoId]` · `POST [id]/report` · `GET [id]/webcams` · `GET import-batches` (admin). Todas exigem sessão; demo só leitura; rate limit `social`; sem 044 → 503 `schema_not_ready`. As coordenadas exatas dos Secret Spots nunca saem do servidor.

## Web
- `components/map/spot-floating-window.tsx`: painel à direita no desktop, bottom sheet no telemóvel (recolher/expandir, Escape para fechar). Mostra fotografia (ou "Sem fotografias"), modalidades, avaliação ("Sem avaliações" quando não há nenhuma), distância, dificuldade ("Não classificado"), Como chegar (Google/OSM/Apple, sem enviar a origem), gosto, estrelas 0–5 + comentário, lista paginada, envio de fotografia, webcams ("Sem câmara disponível para este local") e fonte/atribuição, mais Sugerir correção / Denunciar.
- `sports-intelligence-map.tsx`: clusters + camada GL de pontos (pins DOM só com zoom ≥13 ou ≤120 spots), filtro com as 43 modalidades, interior/exterior, "Com avaliações", pesquisa por nome, tocar no mapa → "Adicionar spot aqui".
- `add-spot-form.tsx`: outras modalidades (até 5), tipo, acesso, interior/exterior, dificuldade (marcada como da comunidade), morada aproximada, passo de pré-visualização e aviso para não publicar dados pessoais.

## Android / iOS
Android: sem alterações neste lote (outro agente está a trabalhar nos ecrãs Android na mesma worktree). Os endpoints acima estão prontos para `SportsIntelligenceMapScreen.kt` / `SpotBottomSheet.kt`. iOS: NOT_VERIFIED (não é possível compilar).
