# Server notes (AWS, terminal only)
1. Launch Amazon Linux 2023 or Ubuntu 24.04, m7i-flex.large (2 vCPU, 8 GB). Disk 50 GB or more.
2. Connect with EC2 Instance Connect (browser). No RDP needed.
3. Clone repo and run setup:
   ```
   gh auth login
   gh repo clone <your-username>/shield-app
   cd shield-app && bash scripts/setup-server.sh
   ```
   Log out and back in once so the Docker group applies.
4. Build: `./scripts/build.sh` (builds our own image from docker/Dockerfile first, see docs/COMMANDS.md)
5. Get the APK to a phone: `gh release create v0.1.0 android/app/build/outputs/apk/debug/app-debug.apk --title "v0.1.0 test"` then open the repo release page on the phone.
6. STOP the instance when done. The public IP changes on restart. Set a billing alert.
