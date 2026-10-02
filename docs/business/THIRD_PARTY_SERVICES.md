# Third-Party Services (investor diligence)

**VERSION:** 1.0 · **DATE:** 2026-09-24 · **CLASSIFICATION:** QUALIFIED INVESTOR

| Service | Purpose | Data | Risk | Fallback |
| --- | --- | --- | --- | --- |
| Vercel | Web host | App traffic | Vendor | Containerize later |
| Supabase | DB / RLS | Core data | Critical | Postgres portable |
| Firebase Auth | IdP | Identity | Critical | Migration costly — intentional |
| MapLibre / OpenFreeMap | Maps | Tiles | Medium | Style URL swap |
| Geoapify | Geocode/route | Server-only keys | Medium | Provider abstraction / Valhalla path |
| Stripe | Payments | Billing | Medium | Keep demo until live keys |
| Wearable APIs | Health | Sensitive | High privacy | Opt-in |
| Food data adapters | Nutrition | Food DB | Medium | Multi-source |
| AI providers | LLM | Prompts/context | High | MCP permissions + audit |
| Analytics | Product | Events | Privacy | Minimize PII |

Costs: DATA REQUIRED from invoices. Lock-in notes: Auth + DB are stickiest.
