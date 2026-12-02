#!/usr/bin/env bash
# One-time setup. Works on Amazon Linux (dnf/yum) and Ubuntu (apt).
set -e

if command -v dnf >/dev/null 2>&1; then
  sudo dnf install -y docker git unzip
  # GitHub CLI is not in the Amazon Linux repos, so add GitHub's repo
  sudo dnf install -y 'dnf-command(config-manager)' || sudo dnf install -y dnf-plugins-core
  sudo dnf config-manager --add-repo https://cli.github.com/packages/rpm/gh-cli.repo
  sudo dnf install -y gh --repo gh-cli || echo "gh install failed: use git + a personal access token instead"
elif command -v yum >/dev/null 2>&1; then
  sudo yum install -y docker git unzip
  echo "Amazon Linux 2: install gh manually (see docs/COMMANDS.md) or use git + a token"
elif command -v apt >/dev/null 2>&1; then
  sudo apt update && sudo apt upgrade -y
  sudo apt install -y docker.io git unzip gh
else
  echo "Unknown package manager"; exit 1
fi

sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"

# 8 GB swap (dd works on every filesystem, including XFS)
if ! swapon --show | grep -q /swapfile; then
  sudo dd if=/dev/zero of=/swapfile bs=128M count=64 status=progress
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi

echo "Done. Log out and back in so Docker works without sudo."
df -h /
free -h
