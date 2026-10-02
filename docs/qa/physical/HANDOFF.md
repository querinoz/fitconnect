# FitConnect Zenith™ — Physical Device APK Handoff

```text
RELEASE_BRANCH=feat/elite-os-v2
RELEASE_SHA=5b685cb8f706e355d5a9c8a0c495837b4c415e24
IMPLEMENTATION_SHA=efec7943a35b923dc57c71d1964c9c9c90e0c57e
RELEASE_VERSION=0.1.0-rc.1
ANDROID_VERSION=0.1.0-rc.1
VERSION_CODE=13
BUILD_TIMESTAMP=2026-09-09T09:53:52+01:00
PACKAGE=com.fitconnect.android
API_BASE_URL=https://fitconnect-phi.vercel.app
CHANNEL=debug (ALLOW_LOCAL_AUTH=true; Firebase google-services present)
```

## APK

`docs/qa/physical/FitConnect-Zenith-RC-5b685cb-v0.1.0-rc.1-vc13.apk` (≈141 MB)

## Your steps

1. Copy this APK to the phone (USB file transfer, Drive, etc.).
2. Install (allow unknown sources if prompted).
3. Launch **FitConnect DEBUG**.
4. Reply here: **installed and running**.

Agent then owns full physical QA via ADB (device already seen as Redmi Note 9S when USB authorized).

## Notes

- Release keystore absent → debug APK (not Play-signed release).
- Identity implementation SHA remains `efec794`; build SHA `5b685cb` adds physical API URL override only.
- Production Vercel is still the older deploy; promotion is a separate gate after physical QA.
