# Session persistence evidence

Captured from the local dev server (`NEXT_PUBLIC_DEMO_MODE=true`).
Playwright device profiles are browser emulation, not physical devices.
Frames contain no secrets, tokens, emails, or account identifiers.

The file `marketing-nav-signed-in.png` on disk is the recapture row. The NOT_VERIFIED row records the rejected splash hash; those bytes were replaced and are not the current file. `community-in-app-shell.png` was not recaptured.

| platform | device | OS | screen | route | language | state | commit SHA | timestamp | test ID | result | sha256 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| web | Desktop Chrome (Playwright emulation, not a physical device) | browser emulation | 1440x900 | /pricing | pt | NOT_VERIFIED — loading splash only (black screen, green pulse). Does not show “Abrir app”. | 899f35706911b10771ccdd0bc89f90e58bf12de9 | 2026-10-07T09:54:51.271Z | session-persistence-nav-signed-in | NOT_VERIFIED | aa6f6cc1c1ad3b2921a6d8026c6dc93211cfb841f611b725414b43d86a14f767 |
| web | Desktop Chrome (Playwright emulation, not a physical device) | browser emulation | 1440x900 | /community | pt | signed-in | 899f35706911b10771ccdd0bc89f90e58bf12de9 | 2026-10-07T09:54:51.271Z | session-persistence-community-shell | pass | d716b7954581fe5107ca52fd08130a3f72ddc4de549615dbdad7126975016917 |
| web | Desktop Chrome (Playwright emulation, not a physical device) | browser emulation | 1440x900 | /pricing | pt | signed-in | 5713459ed7f88cb5812fdf3736d3f7dda2923ee8 | 2026-10-07T10:02:07.930Z | session-persistence-nav-signed-in-recapture | pass | 38ca8c061124a0f320bd78a15ea6d357cd7ba9ee0293c5549deccc16ead31f3b |
