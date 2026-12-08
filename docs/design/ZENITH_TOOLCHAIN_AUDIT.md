# Zenith toolchain audit

**Date:** 2026-12-08  
**Branch:** `feat/zenith-complete-redesign-2026`  
**HEAD:** `dabb8c8a2145d95d726bd66ce9e00e68fe80b766`  
**Gate 1:** OPEN. Install and smoke evidence is recorded below. Phase Zero is not closed.

No application screen, token, navigation, or Supabase migration was changed in this pass. `main` was not updated. Production remains `PRODUCTION NO-GO`.

## Backup

Verifiable bundle, confirmed with `git bundle verify`:

`D:\fitconnect-backups\2026-12-08-zenith-phase0\feat-zenith-complete-redesign-2026.bundle`

The bundle contains a complete history and records HEAD `dabb8c8a2145d95d726bd66ce9e00e68fe80b766`. Untracked root files `postcss.config.js`, `tailwind.config.js`, and `src/styles/design-tokens/css.css` were left untouched. They are a generic Tailwind scaffold and are not the FitConnect token system.

Isolated tools live outside the repo at `D:\fitconnect-toolchain\`.

## Host

| Item | Observed |
|---|---|
| OS | Windows NT 10.0.26300, x64, 16 cores |
| RAM | 63.2 GB, about 45 GB free at probe time |
| GPU | NVIDIA GeForce RTX 4060 Laptop, plus AMD Radeon iGPU |
| Disk | C: 43.6 GB free; D: 82.3 GB free |
| Node on PATH | v26.7.0 |
| nvm | 25.9.0 and 20.19.0 installed. Node 22 from `.nvmrc` is not installed |
| pnpm | 9.15.9, matches `packageManager` |
| Python on PATH | 3.14.5 at `C:\Python314\python.exe` |
| uv | 0.13.13, `C:\Users\duhqu\.local\bin` |
| CPython for tools | 3.12.16 via uv |
| Java | 17.0.12 |
| Android SDK | `ANDROID_HOME` set |
| Gradle wrapper | 9.5.0 |
| Chrome | `C:\Program Files\Google\Chrome\Application\chrome.exe` |
| Xcode | absent (Windows host) |
| WSL | no distribution installed |
| CUDA in the WhisperX torch wheel | false (`torch 2.8.0+cpu`) |

## Repository conflicts that override this prompt

1. Android athlete navigation stays four destinations plus the Train FAB. `AGENTS.md` forbids a drawer and a fifth destination. A curved sidebar is a desktop/web shell question, not a phone tab.
2. `packages/zenith-core` is the deterministic performance engine and depends on `@fitconnect/types` and `@fitconnect/utils`. It is not a domain-agnostic experience SDK. A licensable Zenith OS shell must be a new boundary. This package must not be inverted or renamed in place.
3. Web currently loads Inter. `FITCONNECT-OVERRIDE.md` records Syne, Plus Jakarta Sans, and JetBrains Mono. `docs/design/ZENITH_REDESIGN_EXECUTION.md` forbids an arbitrary font swap before a written decision.
4. `docs/master-plan/23_GO_NO_GO.md` still forbids production launch and lists skill bulk install as out of scope for the August 2026 security freeze. This pass installed agent and media tools outside the FitConnect runtime. It does not reopen production.
5. Strava-origin activity stays owner-only, enforced in the database and RLS. Health Connect remains the Android fitness core behind `FitnessProvider`.
6. `postprocessing@6.36.0` accepts only `three >=0.157 <0.168`. `three.quarks@0.18.0` requires `three >=0.182`. Those two ranges do not overlap. The isolated lab uses `postprocessing@6.39.6` (`three >=0.168 <0.188`) with `three@0.187.0`. Nothing was added to `apps/web`.
7. The five glass frames arrived as one sheet and are stored at `design/reference/zenith-glass/five-reference-sheet.png`. The reading is in `ZENITH_REFERENCE_ANALYSIS.md`. There is still no separate zip.

## Matrix

| # | Tool | Result | Version / commit | Smoke |
|---|---|---|---|---|
| 1 | reanimate | PARTIAL | `3f7a55a2986a84ca2173e86ee9127eefe31d046d` | Bun ran `easing.ts`; fit `easeInOutCubic`, RMSE 0.0214. Full capture not run |
| 2 | motion-design | PASS | `d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb`, skill 1.0.0, MIT | `SKILL.md` read. Entrance decelerates, exit accelerates |
| 3 | mg-styles-15 | PASS | `3d7fcf76ecfb6aabd5f7f8d07f7a6f9324278f1e`, MIT | README and license read. Demo dependencies not installed |
| 4 | huashu-art-motion | PARTIAL | `b60c7e99e76c49b6745b110ab1d1b53bc9032c7c`, skill 1.3.1, MIT | `SKILL.md` read. No editorial film rendered |
| 5 | anidoodle | PARTIAL | `4c782c89199ed27ab6394b9b1a744eb61e9fc159`, Apache-2.0 | `SKILL.md` read. No illustration rendered. No `--trust` install |
| 6 | Manim Community | PASS | 0.22.1 in CPython 3.12.16, MIT | `LoadBar.mp4` at 480p15 |
| 7 | blender-skills | PASS | CLI 1.4.3; skills 1.2.0; Blender 5.3.0 hash `02f0899d78e3` | `blender --background` printed `BLENDER_SMOKE 5.3.0` |
| 8 | three.quarks | PASS | 0.18.0 with `three@0.187.0`, MIT | Node import printed particle API keys |
| 9 | @react-three/postprocessing | PASS | 3.2.2 with `postprocessing@6.39.6` and fiber 9.8.2 | `EffectComposer` imported in the isolated lab |
| 10 | Tweakpane | PASS | 4.0.5, MIT | `Pane` imported in the isolated lab only |
| 11 | EffectCraft | PASS | 0.26.0 portable, Apache-2.0 | SHA256 matched. CLI `--empty info` reported 766 commands |
| 12 | cinetic | PARTIAL | `95252313ff821e8c450455e13bdf013acb557369`, MIT | `SKILL.md` read. Requires Node 22+. No launch film rendered |
| 13 | motionmaxxing | PARTIAL | `8c8ec0f2a6f6c9a0da15cd24f7b1298ab298368c`, Apache-2.0 | `install.sh` reported misses and changed nothing |
| 14 | Openverse | PASS | API `https://api.openverse.org/v1/` | Search returned CC0 result count 240. No asset adopted |
| 15 | librosa | PASS | 1.0.1, ISC | Synthetic 120 BPM clicks measured at 117.45 BPM, 7 onsets |
| 16 | WhisperX | PARTIAL | 3.8.6, torch 2.8.0+cpu, BSD-2-Clause | Tiny CPU transcribe ran. torchcodec could not load against FFmpeg 9 |
| 17 | Remotion skills | PARTIAL | `95b307d6c8b2de01548b5c8f8a1e396c18c83bbd` | Five skills copied and the router was read. No Remotion project |
| 18 | FFmpeg | PASS | 9.1-full_build-www.gyan.dev | 0.25 s WAV encoded. ffprobe duration 0.250000 |

## Per-tool record

### 1. reanimate — PARTIAL

- Category: Agent Skill
- URL: https://github.com/NiazMorshed2007/reanimate
- License: MIT
- Installed: `npx skills add NiazMorshed2007/reanimate --skill reanimate -y --copy`
- Path: `D:\fitconnect\.agents\skills\reanimate`
- Skills.sh audit: Socket `gptSecurity` critical alert, Snyk medium. The skill text asks to clone third-party motion until it matches. FitConnect use is limited to measurement. Literal copies of the reference products are forbidden.
- Bun 1.4.5 ran `scripts/easing.ts --help` and a 9-sample series. Best fit: `cubic-bezier(0.65,0,0.35,1)` / `easeInOutCubic`, RMSE 0.0214, visible duration 320 ms.
- Not done: `scripts/setup.sh`, Playwright capture, or a comparison sheet. Upstream says Windows is untested. WSL is not installed. A site-clone capture was not run.

### 2. motion-design — PASS

- Category: Agent Skill
- URL: https://github.com/LottieFiles/motion-design-skill
- License: MIT
- Commit: `d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb`
- Path: `D:\fitconnect\.agents\skills\motion-design`
- `SKILL.md` read. Working rules for later motion tokens: functional feedback stays short, entrances use deceleration, exits use acceleration, and exits are shorter than entrances. Prefer transform and opacity.

### 3. mg-styles-15 — PASS

- Category: reference library, not an Agent Skill
- URL: https://github.com/Vincentwei1021/mg-styles-15
- License: MIT
- Clone: `D:\fitconnect-toolchain\sources\mg-styles-15` at `3d7fcf76`
- README, license badge, and the 15-style index were read. Demo `package.json` dependencies were not installed into FitConnect.
- Styles worth studying later for brand and promo material: flat vector, line art, isometric, shape morph.
- Cyberpunk HUD is rejected for product UI. It conflicts with the calm athletic direction in `AGENTS.md` and `ZENITH_REDESIGN_EXECUTION.md`.

### 4. huashu-art-motion — PARTIAL

- Category: Agent Skill
- URL: https://github.com/alchaincyf/huashu-art-motion
- License: MIT
- Skill version 1.3.1, commit `b60c7e99e76c49b6745b110ab1d1b53bc9032c7c`
- Path: `D:\fitconnect\.agents\skills\huashu-art-motion`
- `SKILL.md` read, including the storyboard-first path and the note that part of the documentation is Chinese.
- No original editorial film was rendered. That output belongs to the media gate, not to a product screen.

### 5. anidoodle — PARTIAL

- Category: Agent Skill
- URL: https://github.com/alexgreensh/anidoodle
- License: Apache-2.0
- Commit: `4c782c89199ed27ab6394b9b1a744eb61e9fc159`
- Path: `D:\fitconnect\.agents\skills\anidoodle`
- Installed with the skills CLI copy. `--trust` was not used.
- `SKILL.md` read. It forbids unsolicited score downloads. No still or film was rendered.

### 6. Manim Community — PASS

- Category: Python package, isolated venv
- URL: https://github.com/ManimCommunity/manim
- License: MIT
- Command: `uv venv D:\fitconnect-toolchain\venvs\manim --python 3.12` then `uv pip install manim`
- Version: Manim Community v0.22.1
- Smoke: scene `LoadBar` rendered to `D:\fitconnect-toolchain\smoke\manim\media\videos\load_bar\480p15\LoadBar.mp4`
- The scene is a square stroke, not a clinical formula and not a product claim.

### 7. blender-skills — PASS

- Category: Agent Skill plus desktop app
- URL: https://github.com/EL4CTEO/blender-skills
- License: MIT
- CLI: `npx @el4cteo/blender-skills` 1.4.3, inspected with `--help` before install
- Install: `npx @el4cteo/blender-skills install --agent cursor --project D:\fitconnect --skills blender-core,blender-rendering,blender-scene-setup`
- Paths: `D:\fitconnect\.cursor\skills\blender-core`, `blender-rendering`, `blender-scene-setup`
- Blender: winget `BlenderFoundation.Blender` 5.3.0 from `download.blender.org`. Installer hash verified by winget.
- Executable: `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`
- Smoke: `blender --background --python-expr` printed `BLENDER_SMOKE 5.3.0`
- The winget LTS channel is still 4.5.10. The installed build is current stable 5.3.0, which is newer than 5.2. Blender MCP was not installed.

### 8. three.quarks — PASS

- Category: npm package, isolated lab
- URL: https://github.com/Alchemist0823/three.quarks
- License: MIT
- Lab: `D:\fitconnect-toolchain\visual-lab`
- `three@0.187.0` satisfies peer `>=0.182.0`
- Smoke: `import * as quarks from 'three.quarks'` exposed `BatchedParticleRenderer` and related exports. Three revision 187.

### 9. @react-three/postprocessing — PASS

- Category: npm package, isolated lab
- URL: https://github.com/pmndrs/react-postprocessing
- The package name is `@react-three/postprocessing`, not `react-postprocessing`.
- Resolved with `postprocessing@6.39.6` because 6.36.0 cannot peer-depend on Three 0.187.
- Smoke: `EffectComposer` imported as a function. Not added to `apps/web`.

### 10. Tweakpane — PASS

- Category: npm package, dev-only lab
- URL: https://github.com/cocopon/tweakpane
- License: MIT
- Version: 4.0.5
- Smoke: `Pane` imported in the lab. It is not referenced by the FitConnect app.

### 11. EffectCraft — PASS

- Category: standalone desktop / CLI
- URL: https://github.com/storytold/effectcraft
- License: Apache-2.0
- File: `effectcraft-0.26.0-windows-x64-portable.zip`
- SHA256: `f644a1b66f91051e338f01370fb05932f6115dbfefb197f82d8fa6afa5bea20d` matched `SHA256SUMS.txt`
- Smoke: `effectcraft-cli.exe --empty info` printed `EffectCraft 0.26.0 (headless), 766 commands, 308 effects`
- Rust was not compiled from source.

### 12. cinetic — PARTIAL

- Category: Agent Skill
- URL: https://github.com/Leonxlnx/cinetic
- License: MIT
- Commit: `95252313ff821e8c450455e13bdf013acb557369`
- Path: `D:\fitconnect\.agents\skills\cinetic`
- `SKILL.md` read. It asks for Node 22+, FFmpeg 6+, and Chromium. FFmpeg 9.1 and Chrome are present. The shell Node is 26, not the repo's Node 22.
- No launch film, storyboard, or Remotion composition was created. Remotion was not added to the app.

### 13. motionmaxxing — PARTIAL

- Category: Agent Skill
- URL: https://github.com/Tejashmakwana/motionmaxxing
- License: Apache-2.0
- Commit: `8c8ec0f2a6f6c9a0da15cd24f7b1298ab298368c`
- `install.sh` was read before execution. It does not download packages. It checks tools, then copies or links the skill.
- Git Bash run changed nothing. Misses: `python3` on PATH (Windows has `python` and uv's 3.12, not a `python3` command) and Chrome detection inside `scripts/providers.sh`. ElevenLabs is optional and absent.
- `SKILL.md` was read. No film critique was run because there is no launch film yet.

### 14. Openverse — PASS

- Category: HTTP API, not a local library
- URL: https://api.openverse.org/v1/
- Smoke: `GET /v1/images/?q=running&license=cc0&page_size=1`
- Result count: 240
- First hit: title `Running in The City`, license `cc0`, creator `cogdogblog`, source `https://www.flickr.com/photos/37996646802@N01/3907266136`
- The file was not downloaded and is not used in the product. Attribution will be recorded in `docs/design/ASSET_ATTRIBUTION.md` only when an asset is actually adopted.

### 15. librosa — PASS

- Category: Python package, isolated venv
- URL: https://github.com/librosa/librosa
- License: ISC
- Version: 1.0.1 on CPython 3.12.16
- Smoke: 4 seconds of synthetic clicks every 0.5 s (120 BPM). `beat_track` returned 117.45 BPM and onset detection returned 7 events. No commercial music was analyzed.

### 16. WhisperX — PARTIAL

- Category: Python package, isolated venv
- URL: https://github.com/m-bain/whisperX
- License: BSD-2-Clause
- Version: 3.8.6 with `torch==2.8.0+cpu`
- CUDA: false in this wheel, so the CPU path is the one that ran
- Smoke: `tiny` model, `compute_type=int8`, synthetic 0.25 s 440 Hz tone. Output language `ko` with text `.`. That is a non-speech fixture, not a voice-over.
- Blocker: torchcodec could not load `libtorchcodec_core7.dll` through `core4.dll`. The installed FFmpeg is 9.1. TorchCodec documents FFmpeg 4 through 7. Word-level alignment was not run. There is no narration track.

### 17. Remotion skills — PARTIAL

- Category: Agent Skill
- URL: https://github.com/remotion-dev/skills
- License: no SPDX license reported by the GitHub API at audit time
- Commit: `95b307d6c8b2de01548b5c8f8a1e396c18c83bbd`
- Installed copies: `remotion-best-practices` (router version 4.0.549), `remotion-create`, `remotion-markup`, `remotion-studio`, `remotion-render`
- Skills.sh: Snyk critical on `remotion-best-practices`, high on `remotion-markup` and `remotion-render`. They were read as documentation and not executed as a project generator inside the app.
- No Remotion dependency was added to FitConnect.

### 18. FFmpeg — PASS

- Category: CLI
- Source: winget `Gyan.FFmpeg` 9.1, build `ffmpeg-9.1-full_build.zip` from GyanD/codexffmpeg. Winget verified the installer hash.
- Path: `C:\Users\duhqu\AppData\Local\Microsoft\WinGet\Links\ffmpeg.exe`
- Smoke: `sine=frequency=440:duration=0.25` written to `tone.wav`. ffprobe reported `format_name=wav` and `duration=0.250000`.
- This 9.1 build is valid for mux and transcode. It is the wrong major for WhisperX TorchCodec, which stops at FFmpeg 7.

## What was not validated

- iOS, Xcode, and XCTest on this Windows host
- Android assemble and unit tests. No Android source changed
- `pnpm audit`, `pnpm outdated`, and lockfile updates. See `ZENITH_DEPENDENCY_UPDATE_REPORT.md`
- A reanimate capture of a third-party site
- A Zenith launch film
- A separate zip of the glass references. The supplied sheet is now in `design/reference/zenith-glass/`.
