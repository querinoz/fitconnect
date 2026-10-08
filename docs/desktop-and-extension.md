# FitConnect: app de computador, instalação PWA e extensão do Chrome

Owner decision 26 (2026-10-08 14:59 PT). Logo, philosophy and palette unchanged
(Floor #070B14, Voltline #C8FF00, Iris #6C63FF, Telemetry #3CD7FF, Connect #00DDB4). pt-PT default, en/es available.

## 1. Instalar como app (PWA) no Chrome / Edge

- Manifest: `apps/web/public/app.webmanifest` (linked from `lib/seo/site-metadata.ts`), pt-PT, Floor theme,
  FitConnect icons, `start_url=/dashboard`, `display: standalone` + `window-controls-overlay`.
- Service worker: Serwist (`apps/web/app/sw.ts` -> `public/sw.js`, production builds only).
- Install card: `components/shell/install-prompt.tsx` (glass card, texts from the locale dictionaries,
  "Instalar app" in pt-PT). Chrome/Edge also show the install icon in the address bar.

## 2. App de computador (Windows) — `apps/desktop` (Tauri v2)

What it is: a native window (WebView2) that opens the FitConnect web app. No web code is bundled; the remote page
gets **no Tauri IPC access** (no `remote.urls` capability), so the shell adds no attack surface to the web app.

| Feature | How |
|---|---|
| URL | `FITCONNECT_URL` env var > `%APPDATA%\com.fitconnect.desktop\config.json` (`{"url":"https://..."}`) > default. Release default `https://fitconnect-phi.vercel.app`, debug default `http://localhost:3002`. Only `https://` or `http://localhost|127.0.0.1` accepted. |
| Tray | Left click opens; menu: Abrir FitConnect, Iniciar sessão de treino, Pausar sessão de treino, Iniciar com o Windows (checkbox), Sair. Labels pt-PT / en / es by system locale. |
| Close button | Hides to the tray (FitConnect keeps running); "Sair" quits. |
| Single instance | `tauri-plugin-single-instance`: a second launch focuses the window and forwards deep links. |
| Auto-start | `tauri-plugin-autostart`, **off by default**; only the tray checkbox enables it. |
| Deep links | `fitconnect://train/start`, `fitconnect://train/pause`, `fitconnect://open`, `fitconnect://open/<path>` and `fitconnect://<path>` for allowlisted paths (`/dashboard`, `/train`, `/feed`, `/map`, `/sessions`, `/notifications`, `/nutrition`, `/recovery`, `/profile`, `/settings`, `/inbox`). Anything else opens the dashboard; links never leave the configured origin. |
| Installer | NSIS `.exe` (per-user, no admin) and MSI. Unsigned (see Limitations). |

Build (Windows):

```powershell
# one-time: Rust (rustup, MSVC toolchain) + VS Build Tools C++ workload; WebView2 ships with Windows 10/11
pnpm install
pnpm --filter @fitconnect/desktop desktop:build      # -> apps/desktop/src-tauri/target/release/bundle/{nsis,msi}
pnpm --filter @fitconnect/desktop test               # config tests (vitest)
pnpm --filter @fitconnect/desktop test:rust          # URL + deep-link unit tests (cargo test)
# dev against the local web app:  $env:FITCONNECT_URL="http://localhost:3002"; pnpm --filter @fitconnect/desktop desktop:dev
```

Icons are generated from `src-tauri/icons/app-icon-source.png` (FitConnect logo on Floor). Binaries and
`target/` are git-ignored and never committed.

## 3. Extensão do Chrome — `apps/extension` (Manifest V3)

- Popup (glass, Inter, motion with `prefers-reduced-motion` respected): today's workout (title, duration, load,
  readiness ring; "Sem dados" when missing, never invented), session Start/Pause, unread notifications count,
  Persona prompt box (Leo/Maya).
- Options page: language (pt-PT / English / Español), which controls are visible, Persona, and (dev build only) server.
- Toolbar badge: unread count, refreshed every 5 minutes (`alarms`).
- Permissions: `storage`, `alarms`; host permission **only** `https://fitconnect-phi.vercel.app/*`
  (the `--dev` build adds `http://localhost:3002/*`). No `<all_urls>`, `tabs`, `cookies`, `scripting` or `webRequest`.
- Auth: reuses the browser's FitConnect session. Requests go to existing authenticated routes with
  `credentials: "include"`, so Chrome attaches the HttpOnly `fc-firebase-id` cookie for the host the extension is
  allowed to reach. The extension never reads, stores or forwards a token or password, and the server needed **no CORS
  change**. When the session is missing or expired (the ID-token cookie lasts at most ~55 min and is refreshed by the
  web app), the popup shows "Sessão não iniciada" with a button to `/signin`.
- Routes used: `GET /api/v1/training/today`, `GET /api/v1/notifications`, `POST /api/persona/chat`.

Build and load:

```powershell
pnpm --filter @fitconnect/extension test
pnpm --filter @fitconnect/extension typecheck
pnpm --filter @fitconnect/extension ext:zip     # dist/ (unpacked) + fitconnect-extension-0.1.0.zip
pnpm --filter @fitconnect/extension ext:build:dev  # dist-dev/ (also allows localhost:3002)
# Chrome: chrome://extensions -> Modo de programador -> Carregar expandida -> apps/extension/dist
node apps/extension/scripts/screenshot-extension.mjs <outDir>   # Playwright --load-extension smoke + screenshots
```

## Limitations / NOT_VERIFIED

- **Start/Pause handoff:** tray, deep links and extension open `/train?fc_action=start|pause`. The Train screen
  (`components/train/train-experience.tsx`) does **not yet read `fc_action`**; today the link only opens Treino and the
  user taps Iniciar/Pausar there. Wiring it is a small follow-up deliberately left out to avoid colliding with the
  in-progress redesign of that file. There is no server-side session API to start/pause remotely.
- **Notifications** route is backed by an in-memory store (`source: "memory"`), so counts reset on server restart.
- **Unsigned binaries:** the installer and exe are not code-signed; Windows SmartScreen will warn
  ("O Windows protegeu o seu PC" -> Mais informações -> Executar mesmo assim). Chrome Web Store publication not done;
  the extension is loaded unpacked or from the zip.
- **macOS:** `tauri.conf.json` has macOS settings (min 11.0, `.icns`), but nothing was built or run on a Mac: NOT_VERIFIED.
- **Linux:** not built: NOT_VERIFIED.
- If the configured URL is unreachable, the window shows the WebView2 error page (no custom offline page yet).
- **Signed-out deep links lose the action:** the web middleware redirects to `/signin?next=<path>` and drops the
  query string, so `fc_action` only survives when the user is already signed in.

## Verification log (2026-10-08, Windows 11 Home 10.0.26200)

- `tauri build`: NSIS `FitConnect_0.1.0_x64-setup.exe` (1.30 MiB) and MSI `pt-PT` / `en-US` / `es-ES` (2.25 MiB each) built.
  A full per-user install completed (finish page captured) and was then removed with `uninstall.exe /S`.
- Deep links checked through the WebView2 DevTools endpoint: start URL `/signin?next=/dashboard`; after
  `FitConnect.exe fitconnect://train/pause` the running instance navigated to `/signin?next=/train` and still only one
  process existed (single instance OK); `fitconnect://open/admin` (not allowlisted) did not navigate.
- Extension loaded in Playwright Chromium with `--load-extension`; popup got real `401` responses from the local API and
  showed the signed-out card in pt-PT, en and es.
- Screenshots and hashes: `docs/qa/screenshots/desktop-extension/MANIFEST.md`.
