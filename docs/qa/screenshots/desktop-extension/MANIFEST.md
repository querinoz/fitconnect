# Desktop app, installer and Chrome extension screenshots (2026-10-08)

Real captures on Eduardo's Windows PC (no mock-ups). Desktop/installer windows were captured with PrintWindow (window contents only, no screen copy). Extension pages were captured in Playwright Chromium with the unpacked `apps/extension/dist-dev` loaded via `--load-extension`.

Code: `feat/fitconnect` commit `e34c2161` (screenshots taken from the identical tree before the rebase, `2483af93`). Times are PT (Europe/Lisbon). No secrets or personal data (installer path username pixelated).

Not captured: tray menu (needs a real right-click on the notification area), signed-in extension state (no session in the test browser), macOS/Linux (NOT_VERIFIED).

| File | Platform | OS / screen | Language | State | Time (PT) | Result | sha256 |
|---|---|---|---|---|---|---|---|
| `desktop-window-signin-pt.png` | Windows desktop app (Tauri v2, release exe) | Windows 11 Home 10.0.26200, 1920x1080 | pt-PT | Native FitConnect window (FitConnect icon in title bar) with FITCONNECT_URL=http://localhost:3002; opened /dashboard, redirected to /signin (signed out). Web content served by the local dev server of the redesign worktree. | 15:31 | PASS | `90cdcc7e0fbb2c2a13ee8c0ca71a1d25cc14d4f95458cae523e6ac1f8c0f9569` |
| `installer-language-selector.png` | NSIS installer (first, unbranded build) | Windows 11 Home 10.0.26200, 1920x1080 | pt-PT | Language selector (Português / English / Español) | 15:34 | PASS | `0fe5bc6a9bf6dc42fbbcd148c61eaeefac198441ec9ddf2ea001ffe1e317eb23` |
| `installer-wizard-finish-pt-prebrand.png` | NSIS installer (first build, default NSIS sidebar) | Windows 11 Home 10.0.26200, 1920x1080 | pt-PT | Finish page after a real per-user install ('FitConnect foi instalado no seu computador'). This test install was then removed with the silent uninstaller. | 15:34 | PASS | `d5f97ec4aaf1f71b4f30ce08fc6342bdafed2b2322e34c94c6fb032255cd2ca5` |
| `installer-wizard-directory-pt.png` | NSIS installer (final build, FitConnect-branded header) | Windows 11 Home 10.0.26200, 1920x1080 | pt-PT | Install-folder page with the branded header; Windows username in the path pixelated; wizard cancelled (not installed). | 15:41 | PASS | `6601259d230bc0936f6623e04f6d29ddc567ac9872b65a4a88a5c6326eb91ba4` |
| `ext-popup-pt-signed-out.png` | Chrome extension popup (MV3, dev build, Playwright Chromium --load-extension) | Windows 11, popup 368x760 @2x | pt-PT | Signed out: real 401 from localhost:3002 API -> 'Sessão não iniciada' card, session controls; no invented data | 15:42 | PASS | `dac98a8ff2122466e2c22650dd753081641c86f2bc72e246fca9ffaba675cee4` |
| `ext-popup-en-signed-out.png` | Chrome extension popup | Windows 11, popup 368x760 @2x | en | Same state in English | 15:42 | PASS | `27af95697deb2ae27a3fbb49b8d4abeeef9e64d86bf71bf26c248616373ad3b9` |
| `ext-popup-es-signed-out.png` | Chrome extension popup | Windows 11, popup 368x760 @2x | es | Same state in Spanish | 15:42 | PASS | `945ac79e9dd70d14ce742a66c6cab06c43f0767d72bbf89969d947c09ded9ee4` |
| `ext-options-pt.png` | Chrome extension options page | Windows 11, 760x900 @2x | pt-PT | Language, visible controls, Persona, server (dev build only) | 15:42 | PASS | `cebf35bfc2aaa0b8735194813b250c9b56ed3688e1f1d336634c24d3c1cd3e0f` |
