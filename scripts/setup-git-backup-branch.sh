#!/usr/bin/env bash
set -euo pipefail

# Fixit Shield Pro V.1.0.1 — สร้าง Branch Backup เวอร์ชั่นก่อนหน้า และ Push ขึ้น GitHub
REPO_URL="${1:-https://github.com/jakkreewach2-spec/fixit-shieled.git}"
BACKUP_BRANCH="${2:-backup/legacy-web-v3.7}"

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

# 2) Commit and push current Android V.1.0.1 release to main
echo "Staging Fixit Shield Pro Android V.1.0.1..."
git add .
git commit -m "feat: rewrite Fixit Shield Pro as native Android app V.1.0.1 with Wi-Fi QR Debug & Thai README" || echo "No new changes to commit."
git tag -f v1.0.1 -m "Fixit Shield Pro Android V.1.0.1"
echo "Run the following commands to publish:"
echo "  git push -u origin main"
echo "  git push origin v1.0.1"
