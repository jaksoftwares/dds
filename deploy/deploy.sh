#!/bin/sh
# Deploys the Dovepeak stack on the server. Run from the deploy directory (the one holding compose.yaml and .env).
#
#   ./deploy/deploy.sh                          deploy the image named by APP_IMAGE in .env (usually :latest)
#   ./deploy/deploy.sh <image-ref>              deploy a specific image, e.g. for a rollback:
#                                               ./deploy/deploy.sh ghcr.io/jaksoftwares/dovepeak-web:sha-1a2b3c4
#   EDGE=1 ./deploy/deploy.sh                   also start the nginx + certbot edge (only after certificates exist)
#   SKIP_PULL=1 ./deploy/deploy.sh              use images already on the machine (local testing only)
#
# Order: database -> migrations (must exit 0) -> app, reminders, backup -> health check.
set -eu

cd "$(dirname "$0")/.."
COMPOSE="docker compose"

if [ ! -f .env ]; then
  echo "error: .env is missing. Copy .env.example to .env and fill it in first." >&2
  exit 1
fi

if [ "${1:-}" != "" ]; then
  APP_IMAGE="$1"
  export APP_IMAGE
fi

APP_PORT_VALUE="$(grep -E '^APP_PORT=' .env | tail -n 1 | cut -d= -f2- || true)"
APP_PORT_VALUE="${APP_PORT_VALUE:-3000}"

if [ "${SKIP_PULL:-0}" != "1" ]; then
  echo "==> Pulling images (strict: a failed pull stops the deploy)"
  $COMPOSE pull app migrate
fi

echo "==> Starting database"
$COMPOSE up -d --wait --wait-timeout 120 db

echo "==> Running migrations"
$COMPOSE run --rm migrate

echo "==> Starting app and backups (waits for health)"
$COMPOSE up -d --wait --wait-timeout 300 app backup

echo "==> Starting reminders"
$COMPOSE up -d reminders

if [ "${EDGE:-0}" = "1" ]; then
  echo "==> Starting nginx edge"
  $COMPOSE --profile edge up -d --wait --wait-timeout 120 edge certbot
fi

echo "==> Health check"
i=0
until curl -fsS "http://127.0.0.1:${APP_PORT_VALUE}/api/health" >/dev/null 2>&1; do
  i=$((i + 1))
  if [ "$i" -ge 20 ]; then
    echo "error: app did not answer /api/health on port ${APP_PORT_VALUE}" >&2
    $COMPOSE logs --tail 50 app >&2 || true
    exit 1
  fi
  sleep 3
done
echo "OK: app is healthy on port ${APP_PORT_VALUE}"
$COMPOSE ps
