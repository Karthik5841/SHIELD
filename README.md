SHIELD

A digital safety app for people who want a safer internet. Android-first.

Status: early prototype. The app does not block anything yet. The code in prototype/ is a design preview only. Real protection is being built in android/.

Modes
Personal: protect your own device and build better browsing habits.
Family: a family-focused safety experience (basic in V1).
Repository layout
shield-app/
  README.md
  prototype/
    App.js        Expo Snack UI prototype (design reference only)
  android/        Native Kotlin app (real protection). Added in Milestone 4.
  docs/           Notes, privacy policy drafts, Play Store text.
Plan
V1 (free, supported by ads)

Goal: a small, honest, reliable protection that works on a real Android phone.

[x] UI prototype (Milestones 1 and 2 in progress)
[ ] Block one test domain on a real device through a local VPN (DNS only)
[ ] Adult-content blocklist stored on the device
[ ] Protection on/off with accurate status
[ ] Recovers after reboot and network changes
[ ] Prominent VPN disclosure and consent screen
[ ] Banner ad in Personal mode only
[ ] Privacy policy and Play Store listing
[ ] Closed test (12 testers for 14 days), then production
V2 (premium)
More categories and stronger blocking
Tamper alerts
Parent accounts and a weekly summary of what SHIELD blocked on a child's phone
Image-level detection is a separate research task and is not promised
Rules we follow
Never claim real protection when only a visual simulation exists.
Do not launch as a safety product until protection is independently tested.
One task at a time. Test before marking it done.
Do not spend money without discussing it first.
Collect as little user data as possible.
