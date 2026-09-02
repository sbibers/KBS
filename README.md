# KBS Website and Content Management System

KBS is a bilingual English/Arabic company website with a protected content-management dashboard. It serves public services, projects, news, careers, contact forms, and job applications. Administrators manage content, submissions, images, settings, audit logs, security, and self-hosted analytics.

## Stack

- React, TypeScript, Vite, Tailwind CSS, React Router, and TanStack Query
- Node.js, Express, TypeScript, Prisma, and PostgreSQL
- Self-hosted Umami for privacy-focused website analytics
- Docker Compose and Nginx for local and production deployments

## Repository layout

```text
frontend/                  React application and admin dashboard
backend/                   Express API, Prisma schema, migrations, and tests
nginx/                     Local and production HTTPS configurations
docker-compose.yml         Local Docker stack
docker-compose.local-https.yml
docker-compose.prod.yml
DEPLOYMENT.md              Production server runbook
.env.example               Docker environment template
```

Generated output, dependencies, uploads, environment files, database volumes, logs, and TLS private keys are excluded from Git.

## Requirements

- Docker Engine and Docker Compose, or Docker Desktop with WSL integration
- Node.js 20 or newer for non-Docker development
- A localhost certificate generated with `mkcert` for local HTTPS

## Docker quick start

Create the environment file:

```bash
cp .env.example .env
chmod 600 .env
```

Generate independent secrets. Use URL-safe output for database passwords:

```bash
openssl rand -hex 24   # POSTGRES_PASSWORD
openssl rand -hex 24   # UMAMI_DB_PASSWORD
openssl rand -hex 32   # JWT_SECRET
openssl rand -hex 32   # UMAMI_APP_SECRET
openssl rand -hex 16   # desired Umami administrator password
```

Place those values in `.env`. Leave `UMAMI_WEBSITE_ID` empty on the first startup, then run:

```bash
docker compose up -d --build
docker compose ps
```

Open:

- KBS: `http://localhost:8080`
- Umami administration: `http://localhost:3000`

The first Umami login is `admin` / `umami`. Change that password immediately to the value stored in `UMAMI_PASSWORD`.

## Configure the first Umami website

1. Open the Umami administration UI and sign in.
2. Change the default administrator password under profile settings. Put the same value in the root `.env` as `UMAMI_PASSWORD`.
3. Open **Settings → Websites → Add website**.
4. Use a recognizable name such as `KBS`.
5. For local use, set the domain to `localhost`. For production, set the public KBS domain.
6. Save the website and copy its UUID.
7. Set `UMAMI_WEBSITE_ID=<copied-uuid>` in the root `.env`.
8. Rebuild the frontend so the public website ID is embedded in the Vite bundle, and recreate the backend so reporting uses the same ID:

```bash
docker compose up -d --build --force-recreate backend frontend
```

The ID is public by design. Database passwords, the application secret, Umami login password, and API credentials must remain only in the ignored `.env` or a production secret manager.

## Local HTTPS

Install `mkcert`, trust its local CA, and create the localhost certificate:

```bash
mkcert -install
mkcert -cert-file nginx/certs/origin.crt \
  -key-file nginx/certs/origin.key \
  localhost 127.0.0.1 ::1
chmod 600 nginx/certs/origin.key
```

Set:

```env
FRONTEND_URL=https://localhost:8443
VITE_UMAMI_URL=/umami
```

Start the HTTPS stack:

```bash
docker compose -f docker-compose.yml -f docker-compose.local-https.yml up -d --build
```

Open:

- KBS: `https://localhost:8443`
- Umami administration: `https://localhost:8444`
- `http://localhost:8080` redirects to the KBS HTTPS URL.

The public application sends analytics to the same HTTPS origin at `/umami/api/send`; Nginx forwards only collection traffic to the private Umami container.

## Packages and country-specific pricing

The public Packages page is available at `/packages` (`/pricing` redirects to it). Package names, descriptions, limits, monthly and annual prices, currencies, feature lists, country coverage, exclusions, notes, ordering, and visibility are stored in PostgreSQL. The spreadsheet is used only to generate the initial checked-in seed dataset; the running application never reads it.

Initial markets and currencies match the approved workbook:

- Saudi Arabia (`SA`) uses Saudi riyals (`SAR`).
- Iraq (`IQ`) uses US dollars (`USD`).

The initial import contains two package groups per market—accounting and tax—and is protected by the `SeedImport` marker `pricing-workbook-v1`. Once imported, later seed runs leave pricing CMS data unchanged, including administrator edits and deletions.

Administrators manage this data at `/admin/packages`. Public reads are served by:

- `GET /api/packages/markets`
- `GET /api/packages/location`
- `GET /api/packages`

Country selection is fully automatic. The public page has no market selector and does not store a country preference in localStorage. The backend detection logic is:

1. `DEV_COUNTRY_CODE` when `COUNTRY_DETECTION_MODE=development`.
2. The trusted Cloudflare `CF-IPCountry` request header when `COUNTRY_DETECTION_MODE=production`.
3. The detected code must match an active pricing market in PostgreSQL.

The public packages endpoint rejects query parameters, so a visitor cannot select another market through the URL. Unsupported or missing detected countries do not receive another country's prices; the page shows a supported-markets message and a Contact/Request a Quote action instead.

### Test Saudi Arabia locally

Set these values in the root `.env`:

```env
COUNTRY_DETECTION_MODE=development
DEV_COUNTRY_CODE=SA
```

Recreate the backend so it receives the environment change:

```bash
docker compose -f docker-compose.yml -f docker-compose.local-https.yml up -d --force-recreate backend
```

Open or refresh `https://localhost:8443/packages`. Saudi packages must load automatically with SAR prices. No frontend rebuild or localStorage change is required.

### Test Iraq locally

Change only the override and recreate the backend:

```env
COUNTRY_DETECTION_MODE=development
DEV_COUNTRY_CODE=IQ
```

```bash
docker compose -f docker-compose.yml -f docker-compose.local-https.yml up -d --force-recreate backend
```

Refresh `/packages`. Iraq packages must load automatically with their workbook USD prices. The frontend does not need to be restarted.

### Production country detection

The production Compose overlay forces `COUNTRY_DETECTION_MODE=production` and clears `DEV_COUNTRY_CODE`, so a development override cannot replace production detection. Production Nginx forwards Cloudflare's `CF-IPCountry` header to Express. Restrict direct origin access to Cloudflare IP ranges; otherwise a client reaching the origin directly could spoof any HTTP header. Unsupported or missing countries see the availability/contact state and never receive Saudi or Iraqi pricing as a fallback.

The workbook extractor is reproducible but is not part of runtime:

```bash
python3 backend/prisma/scripts/extract-pricing-workbook.py \
  "/path/to/Pricing Services KSA Iraq - English Arabic.xlsx" \
  backend/prisma/pricing-seed-data.js
```

## Umami architecture

The Docker stack contains two physically separate PostgreSQL services and volumes:

```text
KBS frontend → Nginx → KBS backend → postgres / pgdata
             └──────→ Umami collector → umami-postgres / umami_pgdata
KBS backend ────────→ Umami reporting API
```

Umami administration is available locally on port 3000 and through the trusted local HTTPS proxy on port 8444. In production its direct port is bound only to `127.0.0.1`; Nginx exposes the UI through the dedicated analytics hostname.

### Tracking

`frontend/src/analytics/umami.ts` sends pageviews and custom events directly to Umami's collection endpoint. `AnalyticsTracker.tsx` tracks React Router navigation and important interactions.

Tracked custom events include:

- Contact form submissions
- Job application submissions
- Successful admin login and logout
- Service, project, and news views
- Language changes
- Navigation, phone, email, social, messaging, download, button, and search interactions

Public pageview tracking excludes `/admin` routes. Deliberate admin events are still recorded.

Use the reusable utility for new important actions:

```ts
import { trackEvent } from "@/analytics/umami";

trackEvent("important_action", {
  category: "example",
  completed: true,
});
```

Only send non-sensitive metadata. Never send names, email addresses, phone numbers, tokens, passwords, form contents, or uploaded documents.

### Protected reporting API

Every reporting endpoint requires a valid KBS `SUPER_ADMIN` JWT:

- `GET /api/admin/analytics/overview`
- `GET /api/admin/analytics/pages`
- `GET /api/admin/analytics/sources`
- `GET /api/admin/analytics/countries`
- `GET /api/admin/analytics/devices`
- `GET /api/admin/analytics/browsers`
- `GET /api/admin/analytics/events`
- `GET /api/admin/analytics/realtime`
- `GET /api/admin/analytics/health`

Historical endpoints accept `startDate` and `endDate` in `YYYY-MM-DD` format, with a maximum range of 366 days. The backend caches reports for 60 seconds and never returns Umami credentials to the browser.

### Self-hosted API authentication

Self-hosted Umami requires a username and password login to obtain a bearer token. The backend performs this login internally and refreshes the token after an authorization failure.

`UMAMI_API_KEY` remains available for Umami Cloud reporting. A self-hosted installation should leave it empty and configure `UMAMI_USERNAME` and `UMAMI_PASSWORD` instead.

## Environment variables

### Root Docker `.env`

| Variable | Purpose | Secret |
|---|---|---|
| `POSTGRES_USER` | KBS database role | No |
| `POSTGRES_PASSWORD` | KBS database password | Yes |
| `POSTGRES_DB` | KBS database name | No |
| `JWT_SECRET` | KBS administrator token signing | Yes |
| `FRONTEND_URL` | Exact browser origin accepted by the backend | No |
| `COUNTRY_DETECTION_MODE` | `development` for local override or `production` for Cloudflare detection | No |
| `DEV_COUNTRY_CODE` | Local pricing market simulation (`SA` or `IQ`); ignored in production mode | No |
| `UMAMI_DB_USER` | Dedicated Umami database role | No |
| `UMAMI_DB_PASSWORD` | Dedicated Umami database password | Yes |
| `UMAMI_DB_NAME` | Dedicated Umami database name | No |
| `UMAMI_APP_SECRET` | Umami authentication signing secret | Yes |
| `UMAMI_PORT` | Local Umami administration port | No |
| `UMAMI_URL` | Backend-to-Umami API base URL | No |
| `UMAMI_WEBSITE_ID` | Website UUID used for collection and reports | No |
| `UMAMI_API_KEY` | Optional API-key authentication | Yes |
| `UMAMI_USERNAME` | Self-hosted reporting username | No |
| `UMAMI_PASSWORD` | Self-hosted reporting password | Yes |
| `VITE_UMAMI_URL` | Public collection base URL baked into Vite | No |

The frontend build receives `VITE_UMAMI_WEBSITE_ID` from `UMAMI_WEBSITE_ID` in Compose. For standalone frontend builds, set both variables explicitly in the frontend environment.

## Non-Docker development

Start PostgreSQL and Umami first. Copy the component templates:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Backend:

```bash
cd backend
npm install
npx prisma migrate deploy
npm run dev
```

Frontend in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The default backend URL is `http://localhost:5000/api`, and the default Umami URL is `http://localhost:3000`.

## Build and test

Frontend:

```bash
cd frontend
npm install
npm run build
```

Backend:

```bash
cd backend
npm install
npm run build
npm test
```

Backend tests require an explicit test database whose name contains `test`. Copy `backend/.env.test.example` to `backend/.env.test` and use a disposable database only.

Docker validation:

```bash
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs --tail=100 backend umami
```

To confirm collection, open the public site, navigate between pages, submit a safe test event, then check the Umami website overview and the KBS Admin → Analytics page. New events may take a short time to appear in historical reports.

## Production deployment

1. Copy `.env.example` to `.env` on the server and generate unique production secrets.
2. Set `FRONTEND_URL=https://yourdomain.com`.
3. Keep `UMAMI_URL=http://umami:3000` so backend reports stay on the Docker network.
4. Keep `VITE_UMAMI_URL=/umami` for same-origin encrypted collection.
5. Set the production `UMAMI_WEBSITE_ID`, `UMAMI_USERNAME`, and `UMAMI_PASSWORD`.
6. Issue an origin certificate that covers `yourdomain.com`, `www.yourdomain.com`, and `analytics.yourdomain.com`.
7. Replace the placeholder hostnames in `nginx/nginx.conf`.
8. Create DNS records for the main host and analytics host.
9. Start the production stack:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

10. Verify the public site, collection endpoint, protected KBS analytics dashboard, and `https://analytics.yourdomain.com`.

The production overlay does not expose either database. Umami's direct port binds to server loopback only. Restrict the analytics hostname with your preferred access policy if it should not be publicly reachable.

## Backup and restore

Back up both databases independently:

```bash
docker compose exec -T postgres \
  pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > kbs.sql

docker compose exec -T umami-postgres \
  pg_dump -U "$UMAMI_DB_USER" "$UMAMI_DB_NAME" > umami.sql
```

Also back up the `backend_uploads` volume. Test restores regularly. Never use `docker compose down -v` unless you intentionally want to delete both database volumes and all uploaded files.

## Operations

```bash
docker compose ps
docker compose logs -f
docker compose logs -f backend umami
docker compose down
```

For updates, review Umami release notes before pulling a new image, back up `umami_pgdata`, then recreate the service. Major versions can contain schema and API changes.

## Troubleshooting

| Symptom | Check |
|---|---|
| Umami is unhealthy | `docker compose logs umami umami-postgres` and database credentials |
| Analytics health returns 503 | Website UUID, Umami login values, and `UMAMI_URL` |
| No browser events | Rebuild frontend after setting `UMAMI_WEBSITE_ID`; inspect `/umami/api/send` |
| Dashboard is empty | Confirm the selected dates and generate a new public pageview |
| Local certificate warning | Run `mkcert -install` in the browser's host OS and regenerate the certificate |
| Nginx returns 502 for collection | Confirm the `umami` container is healthy |
| Umami login fails after password change | Update `UMAMI_PASSWORD` and recreate the backend |

## Security

- Keep every populated environment file and private key outside Git.
- Change Umami's default administrator password immediately.
- Use different passwords for KBS PostgreSQL, Umami PostgreSQL, KBS administrators, and Umami administrators.
- Do not expose PostgreSQL, the Express backend, or Umami port 3000 to the public internet.
- Keep KBS reporting endpoints protected by `SUPER_ADMIN` JWT authentication and role checks.
- Treat analytics event properties as application data and exclude personal or confidential content.
