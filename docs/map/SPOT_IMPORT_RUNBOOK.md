# Runbook — importação de spots OSM

Nunca correr contra produção sem aprovação explícita. O CLI recusa hosts `postgres` que não sejam locais.

1. Descarregar o extrato e validar o md5: `https://download.geofabrik.de/europe/portugal-latest.osm.pbf` (+ `.md5`).
2. Converter para JSON do estilo Overpass: `python scripts/spots/extract_geofabrik.py portugal-latest.osm.pbf portugal-elements.json` (precisa de `pyosmium`; usar um venv).
3. Dry-run (não escreve nada): `pnpm tsx scripts/spots/import-osm.mts --region pt-all --mode dry-run --elements-file portugal-elements.json --out runs/dry`
4. Ver os relatórios `report-<região>-dry-run.json` (aceites, rejeitados por motivo, duplicados, tokens não mapeados).
5. Aplicar a uma base local: `--mode apply --target pglite` (ou `--target postgres`, com `DATABASE_URL` a apontar para 127.0.0.1).
6. Voltar a aplicar: tem de dar 0 inseridos e 0 atualizados (idempotente por `(source_provider, external_id)` + hash).
7. Os elementos que deixam de existir na fonte ficam `MISSING_AT_SOURCE` e nunca são apagados. As modalidades de origem `USER`, as avaliações e as fotografias mantêm-se.
8. Atualizar `docs/map/SPOT_DATA_IMPORT_MANIFEST.json` a partir dos relatórios.

Opções: `--force` (ignora checkpoints), `--max-tiles N`, `--include-unnamed`. O modo Overpass (sem `--elements-file`) faz uma consulta limitada por tile, com pausa e backoff.

Rollback do esquema: `supabase/rollbacks/044_spots_community_and_import.down.sql` (repõe as 1509 linhas públicas do seed 042).
