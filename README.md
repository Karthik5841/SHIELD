# SHIELD

Layered protection for Android phones. Built in stages, and every claim in the app is only made once that layer works and has been tested.

> **Status: early development (v0.1).** The Android app currently blocks DNS lookups for a small test list only. It is not a finished security product.

## Vision
People install SHIELD because they want their phone protected, the way a company protects an employee's laptop with several layers, not one tool. Android does not let any app promise "complete" protection, so SHIELD is honest: it **blocks known dangerous websites** and **checks device health**, and adds layers over time. See [ROADMAP.md](ROADMAP.md).

## Plans
| | Free (V1) | Premium (V2) |
|---|---|---|
| Block adult, malware and phishing sites | Yes | Yes, more categories |
| Device health checks (V1.5) | Yes | Yes |
| Ads | Banner (Personal mode only, none in Family mode) | None |
| Parent summary of blocked sites | No | Yes |
| Encrypted tunnel (public Wi-Fi) | No | Planned |

## Repo layout
```
android/      Kotlin + Jetpack Compose app (the real product)
prototype/    Expo Snack UI prototype (design reference only, put App.js here)
scripts/      setup-server.sh (AWS box) and build.sh (Docker APK build)
docker/       Dockerfile for our own Android build image
docs/         Server setup notes
ROADMAP.md    Layers, phases, rules
```

## How it works (V1)
SHIELD starts Android's `VpnService`, but routes **only DNS lookups** into the app (not all traffic). For each website name:
- on the blocklist: SHIELD answers "does not exist" (NXDOMAIN), so the page cannot load
- not on the list: SHIELD forwards the lookup to the upstream DNS server (1.1.1.1) and returns the answer

## Build (on the server, Docker)
```
./scripts/build.sh
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

## Rules we follow
1. Blocklist is **adult, malware and phishing only**. Never ad or tracker domains (Google Play rejects VPNs that interfere with ads).
2. Wording is honest: "blocks known dangerous websites", never "fully protects your phone".
3. Show an in-app disclosure and get a tap to accept before starting the VPN.
4. Do not log or sell browsing data. Say so in the privacy policy.
5. Prove each layer on a real phone before adding the next.
