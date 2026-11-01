# Dependency & Cost Register — baseline (presence only, no values)

Costs: NOT_VERIFIED — no billing dashboards accessed; tiers below are what must be decided by owner.

| Service | Purpose | Credentials present | Needed for DEMO | Needed for PROD | Owner action |
|---|---|---|---|---|---|
| Supabase | DB/RLS/storage | yes (1 project) | separate DEMO project | prod project (paid tier likely) | create DEMO project |
| Firebase | Auth/FCM | yes (1 project) | separate DEMO project or tenant | yes | create DEMO project, VAPID, App Check |
| Vercel | web hosting | workflow exists | preview/demo deployment | prod | approve demo domain |
| Stripe | payments | test keys | test mode + prices | live + Connect KYC | create test prices |
| Strava | activities | yes | sandbox app ok | production app approval | — |
| Garmin / WHOOP / Oura / Polar | wearables | none | simulator (labelled) | partner programs | apply to dev programs |
| OpenAI/Anthropic/Gemini | Persona LLM | none | one key with spend cap | yes | choose vendor |
| ElevenLabs | voice | none | optional | yes | key |
| LiveKit | video sessions | none | optional | yes | key |
| Windy Webcams | spot webcams | none | yes for map demo | yes | key |
| Geoapify | geocoding/tiles | none | yes (basemap) | yes | key |
| Upstash Redis | rate limit | yes | yes | yes | — |
| QStash | jobs | none | no | yes | — |
| PostHog / Sentry | analytics/errors | yes | separate DEMO project advisable | yes | — |
| ImageKit | media CDN | none | for curated media | yes | — |
| USDA FDC | nutrition | none | optional | yes | key |
| Apple Developer / Google Play | store releases | not checked | TestFlight/internal track | yes | — |
