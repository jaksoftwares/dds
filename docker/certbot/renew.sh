#!/bin/sh
# Renews Let's Encrypt certificates twice a day (certbot recommends at least daily checks).
# Stops cleanly when the container receives SIGTERM.
trap 'exit 0' TERM INT
while :; do
  certbot renew --webroot -w /var/www/certbot --quiet
  sleep 12h &
  wait $!
done
