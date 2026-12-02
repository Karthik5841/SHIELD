# All commands, in order (Ubuntu 24.04 server)

## 1. Packages (host)
### Amazon Linux 2023 (dnf), user is `ec2-user`
```
sudo dnf install -y docker git unzip
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
```
GitHub CLI (not in the default repos):
```
sudo dnf install -y 'dnf-command(config-manager)'
sudo dnf config-manager --add-repo https://cli.github.com/packages/rpm/gh-cli.repo
sudo dnf install -y gh --repo gh-cli
```
If gh will not install, skip it: use `git clone` with a GitHub personal access token as the password, and upload the APK to a release from the GitHub website instead.

Amazon Linux 2 (yum): same, but `sudo yum install -y docker git unzip`.

### Ubuntu (apt)
```
sudo apt update && sudo apt upgrade -y
sudo apt install -y docker.io git unzip gh
sudo usermod -aG docker $USER
```
Log out and back in, then check: `docker run --rm hello-world`

## 2. Swap (protects builds on 8 GB RAM)
```
sudo dd if=/dev/zero of=/swapfile bs=128M count=64 status=progress
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
free -h && df -h /
```
(Steps 1 and 2 are automated in `bash scripts/setup-server.sh`, which detects dnf, yum or apt.)

## 3. Get the code
```
gh auth login
gh repo clone <your-username>/shield-app
cd shield-app
```

## 4. Build our own image (once)
```
docker build -t shield-builder docker/
```
Installs inside the image: JDK 17, Gradle 8.9, Android command-line tools, platform-tools, platform android-35, build-tools 35.0.0. To change versions:
`docker build --build-arg GRADLE_VERSION=8.10 --build-arg ANDROID_PLATFORM=35 -t shield-builder docker/`

## 5. Build the APK
```
./scripts/build.sh
```
(builds the image first if it does not exist). Output: `android/app/build/outputs/apk/debug/app-debug.apk`

## 6. Send the APK to a phone
```
gh release create v0.1.0 android/app/build/outputs/apk/debug/app-debug.apk --title "v0.1.0 test"
```

## 7. Save your work
```
git add -A
git commit -m "Describe the change"
git push
```

## Handy
```
docker images                 # list images
docker system df              # disk used by Docker
docker volume rm shield-gradle-cache   # clear Gradle cache
docker run --rm -it -v "$PWD/android":/project -w /project shield-builder bash   # shell inside the builder
```
