#!/bin/sh
# Runs the consultation reminder job every 10 minutes. A failed run is logged and retried on the next cycle.
set -u
while true; do
  node_modules/.bin/tsx scripts/send-reminders.ts || echo "reminder run failed"
  sleep 600
done
