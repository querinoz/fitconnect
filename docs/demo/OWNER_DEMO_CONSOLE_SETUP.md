# Owner runbook — create the DEMO projects (Eduardo)

Never paste secret values into git, chat logs or issues. Paste them into Vercel env (DEMO scope) or a local `.env.demo.local` (gitignored).

## 1. Supabase `fitconnect-demo`
1. https://supabase.com/dashboard → New project → Org: same as prod → Name **fitconnect-demo** → Region **eu-west (Ireland/Frankfurt)** same as prod → generate DB password (store in password manager).
2. Wait until healthy. Settings → API: copy **Project URL**, **anon public key**, **service_role key**.
3. Settings → Database → Connection string → **Transaction pooler** URI (with password).
4. Auth → Providers: enable Email; Auth → URL config: Site URL = the DEMO URL (see Vercel step).
5. Do not import prod data. Migrations will be applied by the agent with `DEMO_DATABASE_URL` after you supply it.

## 2. Firebase `fitconnect-demo`
1. https://console.firebase.google.com → Add project → **fitconnect-demo** (Analytics off).
2. Authentication → Get started → enable Email/Password (and Google if wanted).
3. Project settings → General → Add app → Web → nickname `fitconnect-demo-web` → copy the `firebaseConfig` (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
4. Add app → Android, package `com.fitconnect.app` (or demo suffix `.demo` if you want both installed) → download `google-services.json` (keep off git; give file path).
5. Project settings → Service accounts → Generate new private key → JSON (keep local; give file path, not contents).
6. Authentication → Settings → Authorized domains: add the DEMO domain.

## 3. Vercel
Choose: (a) new Vercel project `fitconnect-demo` on same repo, or (b) Preview env of current project. Add env vars from `DEMO_ENVIRONMENT_ARCHITECTURE.md` scoped to DEMO only.

## Widget-ready checklist (what to send the agent)
| Field | Secret? | Where it goes |
|---|---|---|
| DEMO Supabase Project URL | no | `DEMO_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL` (demo scope) |
| DEMO Supabase project ref | no | docs / CLI |
| DEMO anon key | low | `DEMO_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (demo) |
| DEMO service_role key | **yes** | `DEMO_SUPABASE_SERVICE_ROLE_KEY` (server only) |
| DEMO pooler connection string | **yes** | `DEMO_DATABASE_URL` |
| Prod Supabase URL (public) | no | `FITCONNECT_PROD_SUPABASE_URL` |
| Firebase DEMO project ID | no | `DEMO_FIREBASE_PROJECT_ID` |
| Firebase DEMO web config (6 fields) | low | `NEXT_PUBLIC_FIREBASE_*` (demo) |
| Firebase service account JSON (file path) | **yes** | `DEMO_FIREBASE_SERVICE_ACCOUNT_JSON` |
| Android `google-services.json` DEMO (file path) | low | android demo flavor |
| Vercel choice (a/b) + DEMO domain | no | deploy config |
| Stripe **test** secret + webhook secret | **yes** | DEMO scope only |
Use the secure in-chat form for secret fields.
