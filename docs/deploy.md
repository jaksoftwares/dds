# Deploying Dovepeak Technologies

Audience: the person running the server. Assumes comfort with a Linux shell and Docker.

## What runs where

| Service | Purpose | Always on |
| --- | --- | --- |
| `db` | Postgres 16. Data in volume `dovepeak-web_pgdata`. No published port. | yes |
| `migrate` | Applies database migrations, then exits. The app waits for it to succeed. | runs once per deploy |
| `app` | The Next.js site and admin. Listens on `127.0.0.1:${APP_PORT}` only. | yes |
| `reminders` | Sends consultation reminder emails every 10 minutes. | yes |
| `backup` | Encrypted daily dump to volume `dovepeak-web_backups`, kept for `BACKUP_RETENTION_DAYS`. | yes |
| `edge` | nginx: HTTPS on ports 80 and 443, redirects, and the old domains. | profile `edge` |
| `certbot` | Renews the Let's Encrypt certificate twice a day. | profile `edge` |

Uploaded team photos live in volume `dovepeak-web_uploads`.

Only `edge` is exposed to the internet. The `app` port is bound to loopback.

## Before the first deploy

1. **DNS.** Point `dovepeaktechnologies.com` and `www` at the server's IP. The old names (`dovepeakdigital.com`, `dovepeakdigital.co.ke` and their `www` forms) should also point at it so they can redirect.
2. **Server.** Install Docker Engine with the Compose v2 plugin, and `git` (or another way to copy the repository).
3. **Code on the server.** Clone the repository to a directory such as `/opt/dovepeak-web`. The server only needs `compose.yaml`, `docker/`, `deploy/`, and `.env`. Do not clone `compose.local.yaml`; it is for local testing only and is git-ignored.
4. **Registry login.** The image is published to `ghcr.io/jaksoftwares/dovepeak-web`. If the package is private, log in with a token that has `read:packages`:
   `echo "$GHCR_TOKEN" | docker login ghcr.io -u <github-user> --password-stdin`
5. **`.env`.** Copy `.env.example` to `.env` and fill it in:
   - `POSTGRES_PASSWORD`: a long random value. Generate one with `openssl rand -base64 32`.
   - `BACKUP_PASSPHRASE`: a long random value. **Store a copy in a password manager, not on this server.** Without it, backups cannot be restored.
   - `POSTMARK_API_TOKEN`: the server token. The sender `info@dovepeaktechnologies.com` must be verified in Postmark first, or mail will be rejected.
   - `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID`: optional. These are build-time values; see "Changing public settings" below.
   - `APP_IMAGE`: the image tag to run. The release pipeline publishes `:latest` (from `main`) and `:sha-<short>` (every commit) and `:v<x.y.z>` (tags).

   Never commit `.env`. It is git-ignored.

## First deploy

Run these on the server from the deploy directory.

```sh
# 1. Get the certificate first. nginx cannot start without it, and port 80 must be free.
sudo apt-get install -y certbot
sudo certbot certonly --standalone --cert-name dovepeaktechnologies.com \
  -d dovepeaktechnologies.com -d www.dovepeaktechnologies.com \
  -d dovepeakdigital.com -d www.dovepeakdigital.com \
  -d dovepeakdigital.co.ke -d www.dovepeakdigital.co.ke

# 2. Deploy the database, migrations, app, reminders and backups.
./deploy/deploy.sh

# 3. Start the public edge (nginx and the certificate renewer).
EDGE=1 ./deploy/deploy.sh
```

The `certbot` command above uses `--standalone`, which needs port 80 to be free. Renewals afterwards use the webroot that nginx serves, so they work without stopping anything.

Check the result:

```sh
docker compose ps
curl -fsS http://127.0.0.1:3000/api/health      # expect {"status":"ok"}
curl -fsSI https://dovepeaktechnologies.com/     # expect HTTP/2 200
```

Then run the one-time seed for the default booking hours and the founder profile:

```sh
docker compose run --rm app node_modules/.bin/tsx scripts/seed.ts
```

## Creating staff accounts

Staff accounts are created by invitation. The invited person sets their own password.

```sh
docker compose run --rm app node_modules/.bin/tsx scripts/staff-invite.ts name@example.com "Full Name"
```

The script emails the link (valid for 24 hours, one use) and also prints it once in the terminal. Note that the printed link is sensitive until it is used.

## Routine deploys

Pushes to `main` run CI (typecheck, lint, unit tests, database tests, end-to-end tests, and a container smoke test). If all pass, the image is published to GHCR. On the server:

```sh
cd /opt/dovepeak-web
git pull
./deploy/deploy.sh
```

The script pulls the image named by `APP_IMAGE`, runs migrations (the deploy stops if they fail), restarts the app, and checks `/api/health`.

### Rolling back

Deploy the previous image by its commit tag:

```sh
./deploy/deploy.sh ghcr.io/jaksoftwares/dovepeak-web:sha-<previous-short-sha>
```

Migrations are forward only. If the new release applied a migration that the old code cannot work with, a rollback of the image alone is not enough: restore the database from the most recent backup taken before the deploy (see "Restoring a backup").

## Changing public settings

`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_META_PIXEL_ID` are compiled into the site when the image is built. Changing them in `.env` has no effect until a new image is built. Set them as repository variables in GitHub (`Settings > Secrets and variables > Actions > Variables`) and publish a new image.

## Reminders

The `reminders` container runs `scripts/send-reminders.ts` every 10 minutes. It marks each reminder as sent before sending, so a reminder is not sent twice. No cron job is needed on the host.

Check that it runs:

```sh
docker compose logs --tail 20 reminders
```

Each cycle logs a line such as `Reminders sent: 0 day-ahead, 0 one-hour.`.

## Backups

- The `backup` container dumps the database once at start-up and then every 24 hours. A failed run is retried after an hour.
- Dumps are named `dovepeak-<UTC timestamp>.dump.enc` and are encrypted with AES-256 using `BACKUP_PASSPHRASE`.
- Dumps older than `BACKUP_RETENTION_DAYS` are deleted.
- The uploads volume is **not** included in the backup. Back it up separately (see below).

List the backups:

```sh
docker run --rm -v dovepeak-web_backups:/backups dovepeak-web-backup ls -lh /backups
```

### Restoring a backup

Restore into an empty database. Stop the app first so nothing writes during the restore.

```sh
docker compose stop app reminders
# Copy the file out of the volume:
docker run --rm -v dovepeak-web_backups:/backups -v "$PWD":/out dovepeak-web-backup \
  cp /backups/dovepeak-20260101T030000Z.dump.enc /out/restore.dump.enc
# Decrypt and restore. BACKUP_PASSPHRASE must be set in this shell.
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:BACKUP_PASSPHRASE -in restore.dump.enc \
  | docker compose exec -T db pg_restore -U dovepeak -d dovepeak --clean --if-exists --no-owner
docker compose start app reminders
```

The restore was tested on the development stack: an encrypted dump was decrypted and restored into a scratch database with all tables present.

### Backing up uploads

```sh
docker run --rm -v dovepeak-web_uploads:/data -v "$PWD":/out alpine \
  tar czf /out/uploads-$(date -u +%Y%m%d).tar.gz -C /data .
```

Copy the archive off the server. Run this on a schedule (cron) until a proper uploads backup is set up.

## Logs and health

```sh
docker compose logs -f app
docker compose ps
```

Logs are capped at 10 MB per file and 5 files per container. Container health comes from the app's `/api/health` check.

## Troubleshooting

- **`deploy.sh` stops at migrations.** Read the output: `docker compose logs migrate`. Fix the cause, then rerun `./deploy/deploy.sh`. The migration tool is safe to rerun.
- **`edge` will not start.** Check that the certificate exists: `sudo ls /etc/letsencrypt/live/dovepeaktechnologies.com/`. If it does not, repeat step 1 of "First deploy".
- **Mail is not sent.** Postmark rejects mail from an unverified sender. Check the Postmark activity page, and confirm the sender signature for `info@dovepeaktechnologies.com`.
- **Backups fail.** `docker compose logs backup` shows the cause. Check that `BACKUP_PASSPHRASE` is set and the database is healthy.
- **Containers restart in a loop.** `docker compose logs --tail 100 <service>`.

## Not covered here

- Server hardening (SSH keys only, firewall allowing 22, 80, 443, unattended security updates) is the server owner's responsibility.
- Counsel review of the privacy policy before go-live.
- Off-server copies of the backups and uploads.
