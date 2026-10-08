# Progress screenshots, 2026-10-08

Fresh real-app captures requested by the owner on 2026-10-08 13:35 PT ("imagens reais do progresso").
Every file hash is distinct. Frames contain no secrets, tokens or real account data. Timestamps are
Europe/Lisbon (UTC+1). Pre-redesign state: layout fixes and pt-PT localization only, no Canva redesign yet.

Web: local `next dev -p 3002` from this worktree, Chromium (Playwright 1.60), locale pt-PT
(cookie `fitconnect.lang=pt`). Demo mode is OFF in the local env (`NEXT_PUBLIC_DEMO_MODE` is not `true`),
so sign-in goes to the real auth provider. One sign-in attempt with the repo demo account
`tomas@fitconnect.demo` (an Android LOCAL_DEMO persona, not a web account) was rejected with
"Invalid email or password." All authenticated web routes (/dashboard, /feed, /map, /train,
/coach/dashboard, /profile, /settings/appearance, /admin) redirected to `/signin?next=...`:
status NOT_CAPTURED.

| platform | device | OS | screen | route | language | state | commit | timestamp | result | file | sha256 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| web | Chromium 1440x900 (desktop) | Windows 11 host | Landing | / | pt | signed-out | 3bd8c8d0 | 2026-10-08T13:40:05+01:00 | pass | `web-desktop/web-desktop-landing-pt.png` | 166104e2d6fdabfe799a4d1e279227d838b18e4e3fead5bfd8e3248bad2a0f34 |
| web | Chromium 1440x900 (desktop) | Windows 11 host | Sign-in | /signin | pt | signed-out | 3bd8c8d0 | 2026-10-08T13:40:10+01:00 | pass | `web-desktop/web-desktop-signin-pt.png` | c5cbb40d8583d71ea3aff984f73fa62f7d92d5a9ea99acbd8e71f523b8ffb9a6 |
| web | Chromium 1440x900 (desktop) | Windows 11 host | Community | /community | pt | signed-out | 3bd8c8d0 | 2026-10-08T13:40:17+01:00 | pass | `web-desktop/web-desktop-community-pt.png` | f50e6bcf3fe798987be9473e74ff475d77799f1d771181dafbbf68d90ced79e1 |
| web | Chromium 1440x900 (desktop) | Windows 11 host | Pricing | /pricing | pt | signed-out | 3bd8c8d0 | 2026-10-08T13:40:24+01:00 | pass | `web-desktop/web-desktop-pricing-pt.png` | 7beb8e6ed1f0d56601d1788428b53b487e2a0f4174237894698ffdec51eb9b6c |
| web | Chromium 1440x900 (desktop) | Windows 11 host | Sign-in rejected for demo account | /signin (submitted) | pt | signed-out, error shown (English copy: bug) | 3bd8c8d0 | 2026-10-08T13:40:34+01:00 | pass | `web-desktop/web-desktop-signin-attempt-demo-pt.png` | 1dcb75d243acdc48abab3fa288d0227e00723f348c53e4c898d4fd42e734299a |
| web | Chromium 390x844 DPR2 (mobile emulation) | Windows 11 host | Landing | / | pt | signed-out | 3bd8c8d0 | 2026-10-08T13:41:11+01:00 | pass | `web-mobile/web-mobile-landing-pt.png` | 957cc1e2581669a6c4e6a3a2b9e98171e51efcef4e9df9858343e4ec00f517f2 |
| web | Chromium 390x844 DPR2 (mobile emulation) | Windows 11 host | Sign-in | /signin | pt | signed-out | 3bd8c8d0 | 2026-10-08T13:41:16+01:00 | pass | `web-mobile/web-mobile-signin-pt.png` | 1a4943fbb038ec09b5c7a3c9b74f74bf9f54c32366f5e38fd51b565e569f36b8 |
| web | Chromium 390x844 DPR2 (mobile emulation) | Windows 11 host | Community | /community | pt | signed-out | 3bd8c8d0 | 2026-10-08T13:41:21+01:00 | pass | `web-mobile/web-mobile-community-pt.png` | c4ebd22c447b61f0fe7ff41a9162bf481a7b1314489fb2394538bf51786e696e |
| web | Chromium 390x844 DPR2 (mobile emulation) | Windows 11 host | Pricing | /pricing | pt | signed-out | 3bd8c8d0 | 2026-10-08T13:41:27+01:00 | pass | `web-mobile/web-mobile-pricing-pt.png` | cd2dad9abc9aa85d0b3e8103b6ee12e4bda01fed449bfed5ef6c168db29c9a3d |
