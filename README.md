# KBS Website

KBS (Khalil A. Business Solutions Enterprise) is a bilingual public company website and content-management system. The public site presents services, projects, news, careers, and contact information. The protected admin dashboard manages that content and operational submissions.

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- React Hook Form and Zod
- i18next for English/Arabic and RTL support
- Google Analytics 4 through `react-ga4`

### Backend

- Node.js
- Express
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT authentication
- bcrypt password hashing
- Helmet, CORS, rate limiting, Multer, and Sharp
- Google Analytics Data API for protected reporting

### Deployment

- Docker and Docker Compose
- Nginx for static frontend delivery and API/upload proxying
- HTTPS through the production Nginx configuration and an origin certificate

## Project Structure

```text
KBS/
├── frontend/
│   ├── src/              # React pages, admin dashboard, components, API clients
│   ├── public/           # Favicon and static placeholder media
│   ├── scripts/          # Frontend maintenance checks
│   ├── Dockerfile
│   └── package.json
├── backend/
│   ├── src/              # Express app, routes, controllers, services, validation
│   ├── prisma/           # Prisma schema and committed migrations
│   ├── tests/            # Jest and Supertest test suite
│   ├── scripts/          # Operational verification scripts
│   ├── Dockerfile
│   └── package.json
├── nginx/                # Production/local HTTPS Nginx configurations and certs/
├── docker-compose.yml    # Local Docker stack
├── docker-compose.prod.yml
├── docker-compose.local-https.yml
├── DEPLOYMENT.md         # Production deployment runbook
├── SECURITY_AUDIT.md     # Pre-launch security checklist
└── .env.example          # Docker environment template; no real secrets
```

Generated output, dependencies, uploads, local environment files, logs, and certificates are intentionally excluded from Git.

## Development Setup

Requirements: Node.js 20 or newer and PostgreSQL, or Docker Desktop with Docker Compose.

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend development server runs on `http://localhost:5173`.

### Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy
npm run seed
npm run dev
```

The backend development server runs on `http://localhost:5000`.

The backend requires PostgreSQL. Set `DATABASE_URL`, `JWT_SECRET`, `PORT`, `NODE_ENV`, and `FRONTEND_URL` in `backend/.env`.

### Tests

Local backend tests require a separate database whose name contains `test`:

```bash
cd backend
cp .env.test.example .env.test
# edit DATABASE_URL if necessary
npm test
```

The test bootstrap refuses to run when a test database cannot be identified. CI supplies its test environment through workflow variables.

### Production builds

```bash
cd frontend
npm run build

cd ../backend
npm run build
```

## Production Deployment

Create the root environment file from the template and replace every placeholder with deployment-specific values:

```bash
cp .env.example .env
```

For a standard Docker stack:

```bash
docker compose up -d --build
```

### Automatic official service data

On startup, the backend waits for PostgreSQL, applies the committed Prisma
migrations, and runs the idempotent Prisma seed. A new database is populated
automatically with the five official KBS services, so the website is ready to
use without manual admin data entry. Later startups synchronize only the
seed-owned official records and leave user-created content unchanged.

For production, use the production overlay:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

The production overlay seals the PostgreSQL host port, applies resource limits and log rotation, and mounts the HTTPS Nginx configuration. Place the origin certificate and private key in `nginx/certs/` on the deployment host before starting the production stack.

After the backend is healthy, seed the initial administrator once:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec \
  -e SEED_ADMIN_EMAIL=admin@your-production-domain \
  -e SEED_ADMIN_PASSWORD='<temporary-strong-password>' \
  backend node dist/scripts/seedAdmin.js
```

Use one-time credentials supplied through a secret manager or shell environment;
the seed script has no default administrator password. Change the seeded
administrator password immediately. See [DEPLOYMENT.md](./DEPLOYMENT.md) for
DNS, Cloudflare, certificate, firewall, backup, update, and troubleshooting
procedures.

For local HTTPS testing with mkcert:

```bash
docker compose -f docker-compose.yml -f docker-compose.local-https.yml up -d --build
```

Do not commit certificates, private keys, `.env` files, uploads, or build output.

## Environment Variables

### Docker Compose root `.env`

- `POSTGRES_USER` — PostgreSQL username.
- `POSTGRES_PASSWORD` — PostgreSQL password; use a strong deployment-specific value.
- `POSTGRES_DB` — PostgreSQL database name.
- `JWT_SECRET` — backend signing secret; production requires at least 32 characters.
- `FRONTEND_URL` — public frontend origin used by the backend CORS policy.

### Backend `backend/.env`

- `DATABASE_URL`
- `JWT_SECRET`
- `PORT`
- `NODE_ENV`
- `FRONTEND_URL`
- `GA_PROPERTY_ID` — numeric GA4 property ID used by the server-side Data API.
- `GOOGLE_APPLICATION_CREDENTIALS` — absolute path to the Google service-account JSON file.

### Frontend `frontend/.env`

- `VITE_API_URL` — API base URL baked into the Vite build.
- `VITE_ASSET_URL` — base URL for uploaded assets baked into the Vite build.
- `VITE_GA_MEASUREMENT_ID` — public GA4 web-stream Measurement ID. The KBS stream uses `G-FFP1ESJ9PZ`.

Environment templates contain placeholders only. Never place production credentials in the repository.

### Production environment templates

For a standalone production backend/frontend setup, create real environment
files from the production templates and keep them outside version control:

```bash
cp backend/.env.production.example backend/.env.production
cp frontend/.env.production.example frontend/.env.production
chmod 600 backend/.env.production frontend/.env.production
```

The production backend variables are used as follows:

- `NODE_ENV=production` — enables production runtime validation and behavior.
- `PORT` — port used by the Express server.
- `DATABASE_URL` — PostgreSQL connection string consumed by Prisma.
- `JWT_SECRET` — secret used to sign and verify JWTs; generate a unique value
  of at least 32 characters.
- `FRONTEND_URL` — exact HTTPS frontend origin allowed by backend CORS.
- `UPLOAD_PATH` — deployment upload-volume path; keep it aligned with the
  mounted `/app/uploads` path used by the Docker backend. The current upload
  implementation resolves this path from the application working directory
  and does not read the variable directly.
- `GA_PROPERTY_ID` — numeric property ID from Google Analytics Admin → Property details.
- `GOOGLE_APPLICATION_CREDENTIALS` — path to the read-only service-account key.

The production frontend variables are baked into the Vite bundle:

- `VITE_API_URL=/api` — same-origin API prefix routed by nginx.
- `VITE_ASSET_URL=` — empty for same-origin uploaded assets; setting this
  explicitly prevents the development localhost fallback.
- `VITE_GA_MEASUREMENT_ID=G-FFP1ESJ9PZ` — enables GA4 collection. If omitted
  or empty, frontend tracking is disabled automatically without affecting the app.

Docker Compose does not read `backend/.env.production` or
`frontend/.env.production`. For Docker deployment, create the root `.env`
from `.env.example`; Compose uses its `POSTGRES_USER`, `POSTGRES_PASSWORD`,
`POSTGRES_DB`, `JWT_SECRET`, and `FRONTEND_URL` values, while setting the
container-specific backend and frontend production values in the Compose
files.

## Google Analytics 4

The public React application sends page views and selected interaction events
to GA4. Routes under `/admin` are excluded from collection. The protected admin
Analytics page reads reporting data only through the backend; the GA property
ID and service-account credentials are never included in the frontend bundle.

### Required variables

For local frontend development, set this in `frontend/.env`:

```env
VITE_GA_MEASUREMENT_ID=G-FFP1ESJ9PZ
```

For the backend, set these in `backend/.env`:

```env
GA_PROPERTY_ID=<numeric-ga4-property-id>
GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/google-analytics-service-account.json
```

`GA_PROPERTY_ID` is the numeric property ID, not the `G-...` Measurement ID.
The frontend remains usable without a Measurement ID, and the backend remains
usable without Analytics credentials; only the admin Analytics reports are
unavailable when their backend configuration is missing.

For Docker, set the same variables in the root `.env`. Put the JSON key at
`secrets/google-analytics-service-account.json` and use the container path:

```env
VITE_GA_MEASUREMENT_ID=G-FFP1ESJ9PZ
GA_PROPERTY_ID=<numeric-ga4-property-id>
GOOGLE_APPLICATION_CREDENTIALS=/run/secrets/google-analytics-service-account.json
```

The Compose stack mounts the local `secrets/` directory read-only at
`/run/secrets`. The directory is gitignored. Never commit the service-account
JSON file.

### Create and authorize the service account

1. Open Google Cloud Console and select or create a project for KBS.
2. Enable **Google Analytics Data API** for that Cloud project.
3. Open **IAM & Admin → Service Accounts**, create a service account, then
   create and download a JSON key for it.
4. Copy the service account email from the JSON file's `client_email` field.
5. In Google Analytics, select the KBS GA4 property and open
   **Admin → Property access management → Add users**.
6. Add the service-account email with the **Viewer** role. No Editor or
   Administrator permission is required for read-only reports.
7. Copy the numeric property ID from **Admin → Property details** into
   `GA_PROPERTY_ID`.

See Google's official [Analytics Data API quickstart](https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart)
for the Cloud API and service-account flow.

### Run locally

After configuring the files above:

```bash
cd backend
npm install
npm run dev
```

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`, use the public pages, then sign in at
`http://localhost:5173/admin` and open **Analytics**. Reports cover the last 30
days and refresh automatically every 60 seconds. Google may take time to make
new standard-report data available; Realtime is intended for immediate checks.

### Verify DebugView and Realtime

Development builds add GA4's `debug_mode` parameter to page views and events;
production builds do not. To verify local events:

1. Start both applications and open `http://localhost:5173` with browser
   privacy extensions disabled for the site.
2. In Google Analytics open **Admin → DebugView** for the KBS property.
3. Navigate between public routes and trigger forms or contact links. Confirm
   the page views and custom events appear in the debug device timeline.
4. Confirm that visiting `/admin` does not produce a page view.

To test Realtime, keep the public site open in a separate browser or private
window, navigate through a few pages, and open **Reports → Realtime** in Google
Analytics. The admin Analytics page also displays active users and active page
titles from the Realtime Data API and refreshes every 60 seconds.

## API Overview

The backend exposes JSON APIs under `/api`:

- `/api/auth` — login, administrator creation, and password changes.
- `/api/services`, `/api/projects`, `/api/news`, and `/api/statistics` — public content and protected content-management operations.
- `/api/jobs` and `/api/applications` — careers and job applications.
- `/api/messages` — contact submissions and admin message management.
- `/api/images` — authenticated image-library uploads and management.
- `/api/settings` — public site settings and protected updates.
- `/api/sections` — managed website sections.
- `/api/audit-logs` — protected system audit records.

The frontend API clients use the same-origin `/api` path in Docker, where Nginx proxies requests to the backend container.

## Database

The Prisma schema is in `backend/prisma/schema.prisma`. Versioned migrations are committed under `backend/prisma/migrations/`.

Apply committed migrations locally with:

```bash
cd backend
npx prisma migrate deploy
```

The Docker backend entrypoint runs `prisma migrate deploy` before starting the compiled server. Do not edit an applied migration; create a new migration for schema changes.

## Security

- JWT authentication protects administrator sessions.
- Role-based access control restricts privileged administrator operations.
- Passwords are hashed with bcrypt.
- Helmet, CORS, request validation, rate limiting, and upload restrictions are enabled.
- Production traffic should use HTTPS through the production Nginx configuration.
- Keep `JWT_SECRET`, database credentials, origin private keys, and administrator credentials outside Git.
- Back up the PostgreSQL and uploads Docker volumes according to the business recovery requirements.

Review [SECURITY_AUDIT.md](./SECURITY_AUDIT.md) before launch.

## Useful Commands

```bash
# Follow backend logs
docker compose logs -f backend

# Stop the stack while preserving named volumes
docker compose down

# Remove the stack and its data volumes (destructive)
docker compose down -v

# Check the live stack end to end
node backend/scripts/e2e-verification.mjs
```
