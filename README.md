# KBS — Khalil A. Business Solutions Enterprise

Content management system and public website for KBS: a public marketing site (services, projects, news, careers, contact) backed by an admin dashboard for managing all of it.

## Tech stack

**Backend** — `backend/`
- Express 5 + TypeScript
- Prisma ORM + PostgreSQL
- JWT auth, bcrypt password hashing, multer + sharp for image uploads/optimization
- Jest + Supertest for tests

**Frontend** — `frontend/`
- React 19 + TypeScript + Vite
- Tailwind CSS 4
- React Router, TanStack Query, React Hook Form + Zod
- i18next (English/Arabic, including RTL)

## Folder structure

```
KBS/
├── backend/
│   ├── src/
│   │   ├── controllers/    # request handlers, one folder per domain
│   │   ├── routes/         # route definitions, one folder per domain
│   │   ├── services/       # business logic / Prisma queries
│   │   ├── validation/     # Zod schemas
│   │   ├── middleware/     # auth, rate limiting, upload, error handling
│   │   ├── scripts/        # one-off ops scripts (seed admin, reoptimize images)
│   │   ├── config/         # env loading, Prisma client
│   │   ├── app.ts          # Express app + route mounting
│   │   └── server.ts       # entrypoint
│   ├── prisma/              # schema + migrations
│   ├── tests/                # Jest test suite
│   ├── uploads/              # uploaded images (gitignored; a Docker volume in prod)
│   ├── Dockerfile
│   └── docker-entrypoint.sh  # runs `prisma migrate deploy` before starting the server
├── frontend/
│   ├── src/
│   │   ├── pages/public/    # public site pages
│   │   ├── admin/pages/     # admin dashboard pages
│   │   ├── components/      # ui/, layout/, sections/, home/, animation/, admin/
│   │   ├── api/              # one file per backend resource (axios wrappers)
│   │   ├── context/           # Auth + Toast React contexts
│   │   ├── locales/            # en.json / ar.json
│   │   └── App.tsx              # route table
│   ├── public/assets/            # static images/video shipped as-is
│   ├── Dockerfile
│   └── nginx.conf                 # serves the build + proxies /api and /uploads
├── docker-compose.yml               # postgres + backend + frontend
├── docker-compose.prod.yml           # production overlay (see below)
└── .env.example                       # Docker Compose-level config
```

## Environment variables

| File | Variable | Used by | Notes |
|---|---|---|---|
| `.env` (root) | `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | `docker-compose.yml` | Also assembled into the backend's `DATABASE_URL` inside the compose file |
| `.env` (root) | `JWT_SECRET` | backend (via compose) | Must be ≥ 32 characters — the backend refuses to start in production otherwise |
| `.env` (root) | `FRONTEND_URL` | backend (via compose) | CORS allow-list origin |
| `backend/.env` | `DATABASE_URL` | backend (non-Docker) | Full Postgres connection string |
| `backend/.env` | `JWT_SECRET` | backend (non-Docker) | Same rule as above |
| `backend/.env` | `PORT` | backend (non-Docker) | Defaults to `5000` |
| `backend/.env` | `NODE_ENV` | backend (non-Docker) | `development` / `production` / `test` |
| `backend/.env` | `FRONTEND_URL` | backend (non-Docker) | CORS allow-list origin |
| `frontend/.env` | `VITE_API_URL` | frontend (non-Docker) | Baked in at build time by Vite |
| `frontend/.env` | `VITE_ASSET_URL` | frontend (non-Docker) | Baked in at build time by Vite |

Copy each `*.env.example` to `.env` in the same folder before running anything. In Docker, only the root `.env` is needed — `VITE_API_URL`/`VITE_ASSET_URL` are supplied as build args (defaulting to `/api` and empty, matching the nginx reverse-proxy setup) rather than read from `frontend/.env`.

## Running locally (without Docker)

Requires Node 20+ and a running PostgreSQL instance.

```bash
# Backend
cd backend
cp .env.example .env   # edit DATABASE_URL to point at your Postgres
npm install
npx prisma migrate deploy
npm run seed             # creates the default admin (see below)
npm run dev               # http://localhost:5000

# Frontend (separate terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

Run backend tests with `cd backend && npm test` (spins up against `backend/.env.test`, a dedicated test database — see that file for the safety rail preventing tests from ever touching your dev database).

## Running with Docker

Requires Docker + Docker Compose.

```bash
cp .env.example .env   # edit POSTGRES_PASSWORD and JWT_SECRET at minimum
docker compose up -d --build
```

This starts three containers: `postgres`, `backend` (runs `prisma migrate deploy` automatically on startup, then serves the API on an internal-only port), and `frontend` (nginx, published on `http://localhost`, serving the built app and reverse-proxying `/api` and `/uploads` to `backend`). Only the frontend's port 80 and Postgres's port 5433 (mapped from the container's 5432, to avoid colliding with a locally-installed Postgres — for local DB access via psql/DBeaver) are published to the host.

Seed the default admin once the stack is up:

```bash
docker compose exec backend node dist/scripts/seedAdmin.js
```

> **Change the default admin password immediately.** The seed script creates `admin@kbs.com` / `Admin123!` — fine for local development, not acceptable to leave in place anywhere reachable from the internet.

Useful commands:

```bash
docker compose logs -f backend      # tail backend logs (migration output included)
docker compose exec backend sh      # shell into the backend container
docker compose down                 # stop (uploads/DB data persist in named volumes)
docker compose down -v              # stop and wipe volumes (destroys DB data + uploads)
```

## Deployment

For production, layer the operational overlay on top of the base compose file:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

`docker-compose.prod.yml` stops publishing Postgres's port to the host, adds log rotation, and sets conservative CPU/memory limits on `backend`/`frontend`. Point the root `.env` on the production host at real secrets (a strong `JWT_SECRET`, a strong `POSTGRES_PASSWORD`, and the real public `FRONTEND_URL`) — it is never committed to the repository.

Recommendations before going live:
- Rotate the default admin password (see above) right after the first deploy.
- Put a TLS-terminating reverse proxy (e.g. Caddy, or a managed load balancer) in front of the `frontend` container — nginx here only serves plain HTTP.
- `frontend/public/assets/videos/hero-placeholder.mp4` is ~59MB; consider compressing it or serving it from a CDN/object storage rather than the app image if page-load time on the homepage matters.
- Back up the `pgdata` and `backend_uploads` named volumes on whatever schedule matches your data-loss tolerance — neither is backed up automatically.
