# Fontes de dados dos spots e licenciamento

| Fonte | Uso | Licença / termos | Estado |
|---|---|---|---|
| OpenStreetMap via Geofabrik (`portugal-latest.osm.pbf`) | Carga em massa dos spots de Portugal | ODbL 1.0. Atribuição "© OpenStreetMap contributors" mostrada na janela do spot ("Ver fonte"). A base derivada mantém `source_url`, `licence` e `source_tags` por spot | Usado (importação local) |
| Overpass API | Atualizações incrementais limitadas por região/tile | Política de uso: consultas limitadas (bbox ≤ tile), User-Agent identificado, backoff e `Retry-After`, sem consultas globais | Adaptador implementado; da box dá timeout/502, do PC é lento — não usado para a carga |
| OpenFreeMap / MapLibre | Mosaicos do mapa base | OSM/ODbL, atribuição no mapa | Mantido |
| Geoapify (servidor) | Geocodificação, morada aproximada e rotas | Chave só no servidor | Mantido |
| Windy Webcams API v3 | Câmaras perto de spots de surf/vela/kite/ski/caminhada | Termos Windy: links/embeds apontam para windy.com; URLs de imagem do plano gratuito expiram em 10–15 min (não guardados) | `WINDY_WEBCAMS_API_KEY` MISSING → bloqueado, devolve `NOT_CONFIGURED` |
| Google Places | — | Não usado (termos impedem guardar os dados) | Não usado |

Os dados da comunidade (avaliações, comentários, fotografias, gostos) são do FitConnect e vivem em tabelas só de servidor (RLS forçado, sem políticas para clientes). As fotografias perdem os metadados EXIF/XMP/GPS antes de serem guardadas. Não são criados spots, avaliações, comentários ou fotografias fictícios.
