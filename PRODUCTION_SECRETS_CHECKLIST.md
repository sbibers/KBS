# KBS Production Secrets Checklist

This file contains placeholders only. Never commit populated environment files, credentials, passwords, database dumps, or private keys.

## Required Docker values

```env
POSTGRES_USER=<dedicated-kbs-role>
POSTGRES_PASSWORD=<unique-url-safe-random-password>
POSTGRES_DB=<kbs-database-name>
JWT_SECRET=<unique-random-secret-at-least-32-characters>
FRONTEND_URL=https://<production-domain>

UMAMI_DB_USER=<dedicated-umami-role>
UMAMI_DB_PASSWORD=<different-url-safe-random-password>
UMAMI_DB_NAME=<umami-database-name>
UMAMI_APP_SECRET=<unique-random-secret-at-least-32-characters>
UMAMI_URL=http://umami:3000
UMAMI_WEBSITE_ID=<public-website-uuid>
UMAMI_API_KEY=
UMAMI_USERNAME=<self-hosted-reporting-user>
UMAMI_PASSWORD=<self-hosted-reporting-password>
VITE_UMAMI_URL=/umami
```

`UMAMI_API_KEY` is optional. A self-hosted installation normally leaves it empty and uses the username/password pair to obtain bearer tokens internally.

## Standalone backend and frontend

Use the committed `.env.production.example` templates. The standalone backend needs the Umami reporting URL, website UUID, and authentication values. The standalone frontend needs only the public collection URL and website UUID.

## Secret policy

- Generate `JWT_SECRET` and `UMAMI_APP_SECRET` with `openssl rand -hex 32`.
- Generate unrelated KBS and Umami database passwords with `openssl rand -hex 24`.
- Never reuse a KBS administrator password for Umami or either database.
- Store production values in a secret manager or a mode-`0600` host file.
- Keep Umami's API credentials in the backend only.
- A website UUID is public; passwords, application secrets, API keys, and bearer tokens are not.
- Change Umami's default `admin` / `umami` password immediately.

## Certificates and storage

- The certificate must cover the main, `www`, and analytics hostnames.
- Keep `nginx/certs/origin.key` mode `0600` and outside Git.
- Back up `pgdata`, `umami_pgdata`, and `backend_uploads` independently.
- Encrypt database dumps and restrict their retention and access.

## KBS administrator provisioning

Supply these only to the one-time seed command:

```text
SEED_ADMIN_EMAIL=<production-admin-email>
SEED_ADMIN_PASSWORD=<temporary-strong-password>
```

Remove the values from shell history or the secret-manager entry after provisioning, then change the password through the KBS security page.

## Final checks

- [ ] Every placeholder is replaced on the deployment host.
- [ ] No populated `.env`, private key, database dump, or password is tracked by Git.
- [ ] Database passwords and application secrets are unique.
- [ ] Umami's default password has been changed.
- [ ] Main and analytics hostnames are covered by DNS and the certificate.
- [ ] Ports 80 and 443 are the only public application ports.
- [ ] Both PostgreSQL services have no production host port.
- [ ] Umami port 3000 is loopback-only.
- [ ] `docker compose -f docker-compose.yml -f docker-compose.prod.yml config --quiet` succeeds.
- [ ] Both database backups and the upload backup have a tested restore procedure.
