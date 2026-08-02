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

### Backend

- Node.js
- Express
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT authentication
- bcrypt password hashing
- Helmet, CORS, rate limiting, Multer, and Sharp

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

### Frontend `frontend/.env`

- `VITE_API_URL` — API base URL baked into the Vite build.
- `VITE_ASSET_URL` — base URL for uploaded assets baked into the Vite build.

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

The production frontend variables are baked into the Vite bundle:

- `VITE_API_URL=/api` — same-origin API prefix routed by nginx.
- `VITE_ASSET_URL=` — empty for same-origin uploaded assets; setting this
  explicitly prevents the development localhost fallback.

Docker Compose does not read `backend/.env.production` or
`frontend/.env.production`. For Docker deployment, create the root `.env`
from `.env.example`; Compose uses its `POSTGRES_USER`, `POSTGRES_PASSWORD`,
`POSTGRES_DB`, `JWT_SECRET`, and `FRONTEND_URL` values, while setting the
container-specific backend and frontend production values in the Compose
files.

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
