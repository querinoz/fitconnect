# Cobertura de modalidades nos spots (Portugal)

Fonte: importação local do extrato Geofabrik `portugal-latest` (base OSM 2026-10-23T20:20:51Z), contagens dos relatórios `apply #1` (spots aceites por modalidade; um spot pode ter várias). Estas contagens são da base **local** (PGlite) — a migração 044 não foi aplicada a nenhuma base alojada.

Lista canónica: `SPOT_SPORT_OPTIONS` (43 ids). O registo não tem flag "ativo"; todas as 43 estão selecionáveis. COVERED ≥ 20 spots; PARTIAL 1–19.

| Sport id | Estado do mapeamento | Tags OSM `sport=` | Tipos de spot | Dificuldade | Spots PT | Cobertura |
|---|---|---|---|---|---|---|
| STRENGTH | MAPPED | weightlifting, calisthenics | FITNESS_CENTRE, OUTDOOR_GYM | Não classificado | 144 | COVERED |
| BODYBUILDING | MAPPED | bodybuilding | FITNESS_CENTRE | Não classificado | 2 | PARTIAL |
| POWERLIFTING | MAPPED | powerlifting, weightlifting | FITNESS_CENTRE | Não classificado | 10 | PARTIAL |
| RUNNING | MAPPED | running, athletics | TRACK, SPORTS_CENTRE | Não classificado | 247 | COVERED |
| TRAIL_RUNNING | MAPPED | trail_running | ROUTE | sac_scale | 2 | PARTIAL |
| CYCLING | MAPPED | cycling, bmx | TRACK, SPORTS_CENTRE | Não classificado | 38 | COVERED |
| MOUNTAIN_BIKING | MAPPED | mtb | ROUTE, OTHER | mtb:scale | 110 | COVERED |
| SWIMMING | MAPPED | swimming | SWIMMING_POOL, SPORTS_CENTRE | Não classificado | 579 | COVERED |
| TRIATHLON | MAPPED | triathlon | SPORTS_CENTRE | Não classificado | 0 | NO_DATA_IMPORTED |
| FOOTBALL | MAPPED | soccer, futsal, five-a-side | PITCH, SPORTS_CENTRE | Não classificado | 2020 | COVERED |
| BASKETBALL | MAPPED | basketball, streetball | PITCH, SPORTS_HALL | Não classificado | 157 | COVERED |
| TENNIS | MAPPED | tennis, mini_tennis | PITCH, SPORTS_CENTRE | Não classificado | 199 | COVERED |
| PADEL | MAPPED | padel | PITCH, SPORTS_CENTRE | Não classificado | 67 | COVERED |
| VOLLEYBALL | MAPPED | volleyball, beachvolleyball | PITCH, SPORTS_HALL | Não classificado | 61 | COVERED |
| ROWING | MAPPED | rowing | WATER_SPORTS_BASE | Não classificado | 12 | PARTIAL |
| HYROX | NO_OSM_EQUIVALENT | — | FITNESS_CENTRE | Não classificado | 0 | NO_OSM_EQUIVALENT |
| CROSSFIT | MAPPED | crossfit | FITNESS_CENTRE | Não classificado | 29 | COVERED |
| HIIT | NO_OSM_EQUIVALENT | — | FITNESS_CENTRE | Não classificado | 0 | NO_OSM_EQUIVALENT |
| MARTIAL_ARTS | MAPPED | martial_arts, karate, judo, taekwondo, jiu-jitsu, aikido | DOJO, SPORTS_CENTRE | Não classificado | 92 | COVERED |
| BOXING | MAPPED | boxing, kickboxing | SPORTS_CENTRE, FITNESS_CENTRE | Não classificado | 11 | PARTIAL |
| MMA | MAPPED | mma, mixed_martial_arts | SPORTS_CENTRE | Não classificado | 2 | PARTIAL |
| WRESTLING | MAPPED | wrestling | SPORTS_CENTRE | Não classificado | 1 | PARTIAL |
| CLIMBING | MAPPED | climbing, via_ferrata, bouldering | CLIMBING_AREA, SPORTS_CENTRE | climbing:grade:french, climbing:grade:uiaa, via_ferrata_scale | 273 | COVERED |
| HIKING | MAPPED | hiking | ROUTE | sac_scale | 1302 | COVERED |
| SKIING | MAPPED | skiing, ski, cross_country_skiing, ski_jumping, biathlon | WINTER_SPORTS_AREA | piste:difficulty | 3 | PARTIAL |
| GENERAL_FITNESS | MAPPED | fitness, exercise, obstacle_course | FITNESS_CENTRE, OUTDOOR_GYM | Não classificado | 897 | COVERED |
| SURF | MAPPED | surfing | BEACH_BREAK | Não classificado | 92 | COVERED |
| SWIM_OPEN | MAPPED | — | BATHING_PLACE | Não classificado | 18 | PARTIAL |
| SWIM_POOL | MAPPED | — | SWIMMING_POOL | Não classificado | 407 | COVERED |
| YOGA | MAPPED | yoga | FITNESS_CENTRE, SPORTS_CENTRE | Não classificado | 88 | COVERED |
| PILATES | MAPPED | pilates | FITNESS_CENTRE | Não classificado | 36 | COVERED |
| GOLF | MAPPED | golf | GOLF_COURSE | Não classificado | 125 | COVERED |
| SAIL | MAPPED | sailing | WATER_SPORTS_BASE | Não classificado | 14 | PARTIAL |
| PADDLE | MAPPED | canoe, kayak, stand_up_paddleboarding | WATER_SPORTS_BASE | Não classificado | 23 | COVERED |
| WALK | NO_OSM_EQUIVALENT | — | ROUTE | Não classificado | 0 | NO_OSM_EQUIVALENT |
| MOBILITY | NO_OSM_EQUIVALENT | — | OTHER | Não classificado | 0 | NO_OSM_EQUIVALENT |
| SNOWBOARD | MAPPED | snowboard | WINTER_SPORTS_AREA | piste:difficulty | 0 | NO_DATA_IMPORTED |
| RACQUET | MAPPED | racquet, squash, badminton, table_tennis, pickleball | PITCH, SPORTS_HALL | Não classificado | 32 | COVERED |
| TEAM | MAPPED | handball, team_handball, rugby, rugby_union, rugby_league, field_hockey, hockey, baseball, softball, cricket, american_football, korfball, netball | PITCH, SPORTS_HALL | Não classificado | 112 | COVERED |
| GRAVEL | NO_OSM_EQUIVALENT | — | ROUTE | Não classificado | 0 | NO_OSM_EQUIVALENT |
| KITESURF | MAPPED | kitesurfing | BEACH_BREAK, WATER_SPORTS_BASE | Não classificado | 5 | PARTIAL |
| WINDSURF | MAPPED | windsurfing | BEACH_BREAK, WATER_SPORTS_BASE | Não classificado | 2 | PARTIAL |
| SKATEBOARD | MAPPED | skateboard | SKATEPARK | Não classificado | 99 | COVERED |

Notas:
- `NO_OSM_EQUIVALENT` (HYROX, HIIT, WALK, MOBILITY, GRAVEL): sem tag OSM fiável; só spots criados pela comunidade.
- Tokens OSM não mapeados mais frequentes: equestrian, motor, karting, motocross, bullfighting, gymnastics, shooting — fora do catálogo FitConnect.
- Elementos sem nome e piscinas privadas sem nome são excluídos (45 954 piscinas privadas/sem nome, 11 474 elementos sem nome no dry-run inicial).
