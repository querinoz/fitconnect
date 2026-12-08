# Zenith dependency update report

**Date:** 2026-12-08  
**Branch:** `feat/zenith-complete-redesign-2026`  
**HEAD:** `dabb8c8a2145d95d726bd66ce9e00e68fe80b766`  
**Lockfile:** not modified

## Decision

No FitConnect workspace dependency was upgraded in this pass. `pnpm-lock.yaml` was not regenerated. `pnpm update --latest` was not run.

The active shell is Node v26.7.0. `.nvmrc` pins Node 22, and nvm on this machine does not have Node 22 installed (it has 20.19.0 and 25.9.0). Rewriting the lockfile with Node 26 would not be a trustworthy update of the repository contract. `packageManager` is already `pnpm@9.15.9`, and the installed pnpm matches it.

`docs/design/ZENITH_REDESIGN_EXECUTION.md` also says not to add another animation stack to the app just to satisfy a tool list. Three.js, postprocessing, Tweakpane, Manim, WhisperX, and librosa were installed only in `D:\fitconnect-toolchain\`.

## App baseline left unchanged

| Package | Declared range | Notes |
|---|---|---|
| next | `^15.5.24` in `apps/web` | Already above the 15.5.23 RCE note in older project memory |
| react | `^19.0.0` | Isolated lab uses 19.2.0, which satisfies fiber `>=19 <19.4` |
| gsap | `^3.12.5` | Existing web motion stack |
| motion | `^13.0.0` | Existing web motion stack |
| three | absent from `apps/web` | Not introduced |
| Gradle wrapper | 9.5.0 | Not changed |
| Kotlin / Compose / iOS | not audited by a build | No native source edit |

`pnpm audit` and `pnpm outdated` were not run. A CVE count from Node 26 against a Node 22 lockfile would be easy to misread, so this report does not invent one.

## Isolated lab resolution

`D:\fitconnect-toolchain\visual-lab` is a private npm tree, not a workspace member.

| Package | Version | Why this version |
|---|---|---|
| three | 0.187.0 | Current release. Satisfies `three.quarks` `>=0.182` |
| three.quarks | 0.18.0 | Peer matches Three 0.187 |
| postprocessing | 6.39.6 | 6.36.0 only allows `three <0.168`, which cannot sit next to quarks |
| @react-three/postprocessing | 3.2.2 | Peer `postprocessing ^6.36.0` accepts 6.39.6 |
| @react-three/fiber | 9.8.2 | Peer `three >=0.156` and `react >=19 <19.4` |
| react / react-dom | 19.2.0 | Inside the fiber peer range |
| tweakpane | 4.0.5 | Dev tuning only |

`npm install` in that folder succeeded with 32 packages. A Node ESM import loaded Three revision 187, `three.quarks`, `EffectComposer`, and `Pane`.

## Python environments

System Python 3.14.5 was not used for Manim, librosa, or WhisperX. Those packages were installed with uv into separate 3.12.16 virtualenvs under `D:\fitconnect-toolchain\venvs\`.

## Android, iOS, and deploy

Android Gradle, Kotlin, and Compose catalogs were not bumped. iOS packages were not touched, and this host has no Xcode. Vercel, Firebase, Supabase, Stripe, and GitHub deploy workflows were not changed.

## Next update step, when Gate 1 continues

1. Install Node 22 with nvm and use it for any lockfile command.
2. Run `pnpm outdated -r` and `pnpm audit` on that Node.
3. Apply patch and minor updates in a separate commit, then `pnpm install --frozen-lockfile`, typecheck, and the existing test target.
4. Keep majors, including any Next, React, or Kotlin bump, in their own migration with release notes.
