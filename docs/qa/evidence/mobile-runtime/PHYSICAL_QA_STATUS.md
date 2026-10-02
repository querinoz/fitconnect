# Physical Runtime QA — evidence log

## Device
- Redmi Note 9S (curtana) · Android 11 (API 30)
- ADB: `44dc5ec6` (+ WiFi twin)

## APK
- File on phone: `/sdcard/Download/FitConnect-LOGO-v14.apk` (only APK left)
- Installed: `com.fitconnect.android`
- versionName: `0.1.0-rc.1-logo`
- versionCode: **14**
- lastUpdateTime: 2026-09-09 11:07:03

## Launch
- Cold launch (monkey): PASS → Athlete Feed (`athlete_os` / `athlete_feed`)
- Warm launch after force-stop: PASS (no FATAL in logcat window)
- Resumed activity: `com.fitconnect.android/.MainActivity`

## Logo (v14)
- Feed header lockup `eos_fitconnect_lockup`: circular reticle + F + ECG + FITCONNECT wordmark — **VISIBLE on device screenshot**
- Auth brand mark `auth_brand_mark`: same circular mark — **VISIBLE**
- Evidence: `01-logo-crop.jpg`, `01-preview.jpg`, `03-auth-preview.jpg`

## ONE LOGIN (auth UI dump)
- No Athlete/Coach login choice
- No LOCAL_DEMO personas
- No RoleSelect copy
- Fields: email / password / Sign in / Google / Apple only
- Copy states experiences unlock from plan after sign-in

## Crashes
- No `FATAL EXCEPTION` / `AndroidRuntime` in sampled logcat window

## Not yet fully exercised on device (blocked / pending)
- Full Athlete↔Coach mode switch (needs Profile UI interaction; MIUI blocks `adb shell input`)
- Firebase re-login with credentials (needs user or secure test account)
- Maps / telemetry deep audit / Wear hardware
- Offline matrix / rotation

## Verdict so far
🟡 **PARTIAL** — install + cold/warm launch + logo v14 + ONE LOGIN auth surface PASS; core mode-switch / Firebase credential flows still need interactive proof.
