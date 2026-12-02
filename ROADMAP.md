# SHIELD Roadmap

## Protection layers (long-term vision)
| Layer | What it does | Android feasibility | Phase |
|---|---|---|---|
| DNS web filtering | Blocks adult, malware, phishing, scam domains | Doable (VpnService) | V1 |
| Device health checks | Old security patch, Play Protect off, risky settings | Doable, no VPN needed | V1.5 |
| App permission review | Flags apps with camera, mic, location, accessibility access | Doable, limited by Google | V1.5 |
| Unsafe Wi-Fi warning | Open or unencrypted network alert | Doable | V1.5 |
| Parent summary | Weekly count of blocked sites on child phone | Needs backend, consent | V2a |
| Encrypted tunnel | Protects traffic on public Wi-Fi | Needs your own servers (cost) | V2 |
| Image-level nudity detection | On-device AI on screen content | Heavily restricted, research only | V2b (not promised) |
| Antivirus-style app scanning | Malware signatures | Limited, needs licensed engine | Later |

Not possible for any normal app: stopping OS exploits, inspecting inside other apps, blocking apps that use their own encrypted DNS. We never claim these.

## Build order (about 1 hour a day)
### Phase 0: Setup
- [ ] Private GitHub repo `shield-app`, push this folder
- [ ] AWS server running, Docker installed (`scripts/setup-server.sh`)
- [ ] Recruit 12 testers with Android phones (Play closed test needs 12 for 14 days)
- [ ] Check Play Console registration fee

### Phase 1: Prove the build
- [ ] `./scripts/build.sh` produces an APK
- [ ] APK installs and opens on a real phone

### Phase 2: Prove real blocking (riskiest part)
- [ ] Turn SHIELD on, `example.com` fails to load in Chrome
- [ ] Turn SHIELD off, `example.com` loads again
- [ ] Other sites keep working while SHIELD is on

### Phase 3: Make it a product
- [ ] Real blocklist file (adult, malware, phishing only) loaded from the app
- [ ] Foreground service and notification so Android does not kill it
- [ ] Restart after reboot, survive Wi-Fi and data switches
- [ ] Honest status screen
- [ ] Port the prototype UI design into Compose

### Phase 4: Release
- [ ] In-app disclosure (done in v0.1, review wording), privacy policy
- [ ] AdMob banner on Personal mode only (test ads first)
- [ ] Play listing and VPN declaration form with demo video
- [ ] 14-day closed test with 12 testers, then production

### V1.5, V2 and later
See the layer table above.
