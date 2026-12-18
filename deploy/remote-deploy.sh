#!/usr/bin/env bash
set -euo pipefail

APP_DIR=/var/www/app
cd "$APP_DIR"

echo "==> Fetching latest code"
git fetch --all
git reset --hard origin/main

echo "==> Installing server deps"
cd "$APP_DIR/server" && npm ci --omit=dev

echo "==> Installing client deps & building"
cd "$APP_DIR/client" && npm ci && npm run build

echo "==> Restarting PM2"
pm2 reload all --update-env

echo "==> Health check"
sleep 3
curl -fsS http://localhost:5000/api/health > /dev/null
curl -fsS -I http://localhost:3000 > /dev/null
echo "Deploy successful"
