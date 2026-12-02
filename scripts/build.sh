#!/usr/bin/env bash
# Builds the debug APK inside our own Docker image (docker/Dockerfile).
set -e
REPO="$(cd "$(dirname "$0")/.." && pwd)"
IMAGE=shield-builder

# Build the image once (takes several minutes, needs about 5 GB disk)
if ! docker image inspect $IMAGE >/dev/null 2>&1; then
  docker build -t $IMAGE "$REPO/docker"
fi

docker run --rm \
  -e HOST_UID="$(id -u)" -e HOST_GID="$(id -g)" \
  -v "$REPO/android":/project \
  -v shield-gradle-cache:/gradle-home \
  -w /project $IMAGE \
  sh -c 'gradle assembleDebug --no-daemon; s=$?; chown -R $HOST_UID:$HOST_GID /project; exit $s'

echo "APK: $REPO/android/app/build/outputs/apk/debug/app-debug.apk"
