#!/bin/sh
# Daily encrypted PostgreSQL backups.
#
# Each dump is compressed and encrypted with AES-256 using BACKUP_PASSPHRASE.
# Keep the passphrase somewhere other than this server (a password manager).
# Without it the backups cannot be restored.
#
# Restore: openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:BACKUP_PASSPHRASE -in FILE.dump.enc | pg_restore ...
set -eu

: "${BACKUP_PASSPHRASE:?BACKUP_PASSPHRASE must be set}"
: "${PGHOST:=db}"
: "${PGUSER:?PGUSER must be set}"
: "${PGDATABASE:?PGDATABASE must be set}"
: "${RETENTION_DAYS:=14}"
export PGPASSWORD="${PGPASSWORD:-}"

run_backup() {
  stamp="$(date -u +%Y%m%dT%H%M%SZ)"
  file="/backups/${PGDATABASE}-${stamp}.dump.enc"
  tmp="${file}.partial"
  echo "[backup] dumping ${PGDATABASE} to ${file}"
  pg_dump --format=custom --no-owner --no-privileges -h "$PGHOST" -U "$PGUSER" "$PGDATABASE" \
    | openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:BACKUP_PASSPHRASE -out "$tmp"
  mv "$tmp" "$file"
  # Remove dumps older than the retention period.
  find /backups -name "${PGDATABASE}-*.dump.enc" -type f -mtime "+${RETENTION_DAYS}" -delete
  echo "[backup] done"
}

# Back up at start-up, then every 24 hours. A failed run is retried after one hour.
while true; do
  if run_backup; then
    sleep 86400
  else
    echo "[backup] FAILED, retrying in one hour"
    sleep 3600
  fi
done
