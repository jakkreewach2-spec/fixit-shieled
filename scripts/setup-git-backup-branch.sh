#!/usr/bin/env bash
set -euo pipefail

# Fixit Shield Pro V.1.0.2 — สร้าง Branch Backup เวอร์ชั่นก่อนหน้า และ Push ขึ้น GitHub
REPO_URL="${1:-https://github.com/jakkreewach2-spec/fixit-shielded.git}"
BACKUP_BRANCH="${2:-backup/android-v1.0.1}"

if [ ! -d ".git" ]; then
  echo "Initializing Git repository..."
  git init -b main
  git remote add origin "$REPO_URL"
fi

echo "Fetching existing branches from origin..."
git fetch origin || true

# 1) Create backup branch preserving the previous commit / legacy versions
if git rev-parse --verify origin/main >/dev/null 2>&1; then
  if ! git rev-parse --verify "$BACKUP_BRANCH" >/dev/null 2>&1; then
    echo "Creating backup branch '$BACKUP_BRANCH' from previous origin/main..."
    git branch "$BACKUP_BRANCH" origin/main
  fi
  echo "Pushing backup branch '$BACKUP_BRANCH' to origin..."
  git push -u origin "$BACKUP_BRANCH"
else
  echo "No existing origin/main found. You can archive old files in public/archives/ before pushing."
fi

# 2) Commit and push current Android V.1.0.2 release to main
echo "Staging Fixit Shield Pro Android V.1.0.2..."
git add .
git commit -m "feat: upgrade Fixit Shield Pro Android to V.1.0.2 (Wi-Fi Debug fix, 5-threat scanner, battery optimizer)" || echo "No new changes to commit."
git tag -f v1.0.2 -m "Fixit Shield Pro Android V.1.0.2"
echo "Run the following commands to publish:"
echo "  git push -u origin main"
echo "  git push origin v1.0.2"
