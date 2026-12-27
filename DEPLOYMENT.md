# KBS Production Deployment Guide

## Architecture

```text
Browser → Cloudflare → frontend Nginx :443
                         ├─ React SPA
                         ├─ /api/* → backend:5000
                         ├─ /uploads/* → backend:5000
                         └─ /umami/api/send → umami:3000

analytics.yourdomain.com → frontend Nginx → umami:3000

backend → postgres:5432          (KBS database)
backend → umami:3000             (protected reporting API)
umami   → umami-postgres:5432    (separate analytics database)
```

Only ports 80 and 443 are public. Both PostgreSQL services and the Express API remain Docker-internal. The production overlay binds Umami's direct port to server loopback only.

## Prerequisites

- Ubuntu 22.04 or newer, with at least 2 GB RAM recommended
- Docker Engine 25 or newer and Docker Compose 2.20 or newer
- Main, `www`, and `analytics` DNS records pointed to the server
- Cloudflare SSL mode set to **Full (strict)**

## 1. DNS and certificate

Create proxied records for:

```text
yourdomain.com
www.yourdomain.com
analytics.yourdomain.com
```

Create a Cloudflare Origin Certificate containing `yourdomain.com` and `*.yourdomain.com`. Save it on the host:

```bash
mkdir -p nginx/certs
chmod 700 nginx/certs
# Save the certificate as nginx/certs/origin.crt
# Save the private key as nginx/certs/origin.key
chmod 600 nginx/certs/origin.key
```

Never commit either file.

Replace every `yourdomain.com` placeholder in `nginx/nginx.conf` with the production domain:

```bash
sed -i 's/yourdomain.com/your-actual-domain.com/g' nginx/nginx.conf
```

## 2. Production environment

```bash
cp .env.example .env
chmod 600 .env
```

Generate unrelated secrets for every role:

```bash
openssl rand -hex 24  # KBS database password
openssl rand -hex 24  # Umami database password
openssl rand -hex 32  # JWT secret
openssl rand -hex 32  # Umami application secret
openssl rand -hex 16  # desired Umami administrator password
```

Populate `.env`:

```env
POSTGRES_USER=kbs
POSTGRES_PASSWORD=<url-safe-random-value>
POSTGRES_DB=kbs
JWT_SECRET=<random-hex-value>
FRONTEND_URL=https://yourdomain.com

UMAMI_DB_USER=umami
UMAMI_DB_PASSWORD=<different-url-safe-random-value>
UMAMI_DB_NAME=umami
UMAMI_APP_SECRET=<different-random-hex-value>
UMAMI_PORT=3000
UMAMI_URL=http://umami:3000
UMAMI_WEBSITE_ID=
UMAMI_API_KEY=
UMAMI_USERNAME=admin
UMAMI_PASSWORD=<desired-umami-admin-password>
VITE_UMAMI_URL=/umami
```

Keep `UMAMI_WEBSITE_ID` empty only for the first startup.

The production Compose overlay forces pricing detection into production mode:

```env
COUNTRY_DETECTION_MODE=production
```

It also clears `DEV_COUNTRY_CODE`, so the local override cannot affect deployed pricing. Cloudflare adds `CF-IPCountry`, production Nginx forwards it to the backend, and Express selects an active database market (`SA`/`SAR` or `IQ`/`USD`). Restrict origin traffic to Cloudflare's published IP ranges; an origin that is directly reachable cannot safely treat a request header as trusted. Packages and pricing are read from PostgreSQL, never from the Excel workbook at runtime.

## 3. First startup and Umami website

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
```

Open `https://analytics.yourdomain.com` and sign in with the initial `admin` / `umami` account. Immediately change that password to the `UMAMI_PASSWORD` value stored in `.env`.

Create a website for the public KBS domain, copy its UUID, and set:

```env
UMAMI_WEBSITE_ID=<website-uuid>
```

Rebuild the browser bundle and recreate the reporting backend:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml \
  up -d --build --force-recreate backend frontend
```

## 4. Seed the first KBS administrator

After the backend is healthy:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec \
  -e SEED_ADMIN_EMAIL=admin@your-production-domain \
  -e 'SEED_ADMIN_PASSWORD=<temporary-strong-password>' \
  backend node dist/scripts/seedAdmin.js
```

Change the temporary password after the first KBS login.

## 5. Verification

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
curl -I http://yourdomain.com
curl https://yourdomain.com/api/health
curl https://yourdomain.com/api/packages/location
curl https://yourdomain.com/api/packages
curl -I https://analytics.yourdomain.com
```

Verify manually:

- Public pages load in English and Arabic.
- The Packages page automatically selects the Cloudflare country when it is supported and has no public market selector.
- Saudi visitors see only `SAR` packages and Iraqi visitors see only `USD` packages.
- Unsupported countries see the supported-markets message and Contact/Request a Quote action.
- KBS administrator login and content management work.
- Umami administrator login works only over HTTPS.
- Navigating public pages creates pageviews in Umami.
- A custom interaction creates an Umami event.
- KBS Admin → Analytics loads overview, pages, sources, countries, devices, browsers, events, and realtime visitors.
- The protected `/api/admin/analytics/health` response reports a reachable Umami API.

## 6. Firewall

```bash
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

Do not allow public access to ports 3000, 5000, 5432, or 5433.

## 7. Backups

Back up the two databases independently:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec -T postgres \
  pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > kbs_$(date +%Y%m%d).sql

docker compose -f docker-compose.yml -f docker-compose.prod.yml exec -T umami-postgres \
  pg_dump -U "$UMAMI_DB_USER" "$UMAMI_DB_NAME" > umami_$(date +%Y%m%d).sql
```

Back up the `backend_uploads` volume as well. Test database and upload restores before relying on them.

## 8. Updates

Before updating the Umami image, review its release notes and back up `umami_pgdata`.

```bash
git pull
docker compose -f docker-compose.yml -f docker-compose.prod.yml pull
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

After a major Umami upgrade, verify its migrations, refresh PostgreSQL statistics if the release notes request it, and re-test every analytics endpoint.

## 9. Google indexing (SEO) go-live checklist

The public site is server-rendered by the `ssr` service: Google receives complete HTML for every page, in English (`/…`) and Arabic (`/ar/…`), with titles, descriptions, canonical and hreflang links, structured data, `robots.txt`, and `sitemap.xml`. Google can only see this once **this version is deployed** — the older client-only build served an empty page to crawlers.

1. **Deploy this version** (commit, push, `git pull` on the server, then the `up -d --build` command above). Confirm `docker compose ps` shows `ssr` as healthy.
2. **Set the domain** in the server `.env`, then recreate `ssr` (`... up -d ssr`):
   ```env
   SITE_URL=https://www.your-domain.com          # the ONE address Google should index
   PRODUCTION_HOSTS=your-domain.com,www.your-domain.com
   SITE_ENV=production
   ```
   Every host in `PRODUCTION_HOSTS` other than the `SITE_URL` host is permanently redirected (301) to `SITE_URL`, so Google never indexes two copies of the site. Never set `SITE_ENV=staging` on the live server (the production hosts are protected anyway).
3. **Nginx and DNS:** replace `yourdomain.com` in `nginx/nginx.conf` with the real domain, and point both the bare and `www` DNS records at the server.
4. **Cloudflare:** SSL mode *Full (strict)*; do not block verified bots (keep *Bot Fight Mode* off or allow "Known bots"); no rule that challenges `/robots.txt` or `/sitemap.xml`.
5. **Audit the live site** from any machine with Node 20+:
   ```bash
   cd frontend && npm run seo:audit -- https://www.your-domain.com
   ```
   It must end with `0 problem(s)`. It fetches every sitemap URL as Googlebot (no JavaScript) and checks status codes, noindex, canonical, hreflang pairs, titles, descriptions, headings, real text content, structured data, 404 handling, and cloaking.
6. **Google Search Console** (https://search.google.com/search-console):
   - Add a **Domain** property and verify it with the DNS TXT record Google gives you.
   - *Sitemaps* → submit `https://www.your-domain.com/sitemap.xml`.
   - *URL Inspection* → test `/` and `/ar` → **Request indexing**; "View tested page" must show the page text.
   - After a few days, check *Indexing → Pages* for errors. New sites usually appear within days to a few weeks.
7. Optional: add the same sitemap in Bing Webmaster Tools (it can import from Search Console).

## Troubleshooting

| Symptom | Resolution |
|---|---|
| `umami-postgres` unhealthy | Verify the dedicated database variables and volume permissions |
| `umami` unhealthy | Inspect `docker compose logs umami umami-postgres` |
| Analytics health is 503 | Verify website UUID, URL, username, and password |
| Tracking returns 404/502 | Verify the `/umami/api/send` Nginx location and Umami health |
| No pageviews | Rebuild frontend after setting the website UUID |
| Umami UI certificate error | Ensure the wildcard certificate covers the analytics hostname |
| KBS API returns 502 | Verify backend and KBS PostgreSQL health |

Never use `docker compose down -v` during normal operations; it deletes both database volumes.
