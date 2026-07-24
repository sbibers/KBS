# KBS Production Secrets Checklist

This checklist contains instructions and placeholders only. Never commit real
credentials, private keys, or completed production `.env` files.

## Docker deployment values

Create the root Compose environment file on the deployment host:

```bash
cp .env.example .env
chmod 600 .env
```

Set these values in the root `.env`:

```env
POSTGRES_USER=<dedicated-production-db-user>
POSTGRES_PASSWORD=<unique-random-password-at-least-20-characters>
POSTGRES_DB=<production-db-name>
JWT_SECRET=<unique-random-secret-at-least-32-characters>
FRONTEND_URL=https://<production-domain>
```

Compose uses these values to create PostgreSQL credentials, assemble the
backend `DATABASE_URL`, configure JWT signing, and set the exact CORS origin.
The backend container runs with `NODE_ENV=production`, `PORT=5000`, and
`UPLOAD_PATH=/app/uploads`; the upload volume is mounted at that same path.

## Standalone application values

For non-Docker production processes, create the application-specific files:

```bash
cp backend/.env.production.example backend/.env.production
cp frontend/.env.production.example frontend/.env.production
chmod 600 backend/.env.production frontend/.env.production
```

Backend:

```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://<db-user>:<db-password>@<db-host>:5432/<db-name>
JWT_SECRET=<unique-random-secret-at-least-32-characters>
FRONTEND_URL=https://<production-domain>
UPLOAD_PATH=/app/uploads
```

Frontend:

```env
VITE_API_URL=/api
VITE_ASSET_URL=
```

`VITE_API_URL` and `VITE_ASSET_URL` are baked into the frontend bundle. The
empty asset URL keeps uploaded files same-origin through nginx.

## Secret generation and policy

- Generate `JWT_SECRET` with a cryptographically secure generator, such as
  `openssl rand -hex 32`; use at least 32 characters and never reuse it.
- Generate a unique PostgreSQL password of at least 20 random characters;
  avoid dictionary words, usernames, domains, and reused credentials.
- Use a dedicated least-privilege PostgreSQL role for this application.
- Set `FRONTEND_URL` to one exact HTTPS origin; do not use `*`, localhost, or
  an origin with a trailing path.
- Store secrets in the host secret manager or protected environment files,
  with file mode `0600` and restricted operator access.

## Upload storage

- Keep `UPLOAD_PATH=/app/uploads` aligned with the Docker volume mount.
- The current backend resolves uploads directly under `/app/uploads`; this is
  intentional because Docker controls the path and persists the named volume.
- Do not refactor upload-path handling unless the deployment moves the volume
  outside that path.
- Ensure the mounted directory is writable by the non-root container user and
  not writable by unrelated host users. The image prepares `/app/uploads` and
  `/app/uploads/images` for the `node` runtime user.
- Back up the upload volume together with the PostgreSQL volume.

## One-time administrator provisioning

Supply these only for the seed command, through a secret manager or protected
shell environment; do not add them to any committed template:

```text
SEED_ADMIN_EMAIL=<production-admin-email>
SEED_ADMIN_PASSWORD=<temporary-strong-admin-password>
```

After provisioning, change the administrator password and remove the seed
values from the shell/session or secret manager entry used for provisioning.

## Final checks before startup

- [ ] All placeholders are replaced on the deployment host.
- [ ] No completed `.env`, password, JWT secret, or private key is committed.
- [ ] Production domain and HTTPS certificate names match.
- [ ] PostgreSQL port is not exposed publicly.
- [ ] Ports 80 and 443 are the only public application ports.
- [ ] `docker compose -f docker-compose.yml -f docker-compose.prod.yml config`
      succeeds before `up`.
