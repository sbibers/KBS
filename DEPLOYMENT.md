# KBS Production Deployment Guide

## Architecture

```
Internet (browser)
      │
      │  HTTPS :443  (Cloudflare edge terminates TLS → sends to origin)
      │  HTTP  :80   (nginx redirects to HTTPS)
      │
  Nginx container  (frontend)
      │
      ├── /            → React SPA static files  (dist/)
      ├── /api/*       → http://backend:5000
      └── /uploads/*   → http://backend:5000
      
  backend container  (Express, HTTP only, port 5000 – internal only)
  postgres container  (port 5432 – internal only, no host mapping)
```

---

## Prerequisites

| Requirement | Notes |
|---|---|
| Linux VPS (Ubuntu 22.04+ recommended) | Minimum 1 vCPU / 1 GB RAM |
| Docker Engine ≥ 25 | https://docs.docker.com/engine/install/ |
| Docker Compose plugin ≥ 2.20 | Included with Docker Engine |
| Domain pointed at server IP | A record: `yourdomain.com` → `<server-ip>` |
| Cloudflare account with domain | Proxy mode enabled (orange cloud ☁️) |

---

## Step 1 – Point DNS to Your Server

In Cloudflare Dashboard → DNS → Records:

| Type | Name | Content | Proxy |
|---|---|---|---|
| A | `@` | `<your-server-IP>` | ✅ Proxied (orange cloud) |
| A | `www` | `<your-server-IP>` | ✅ Proxied (orange cloud) |

---

## Step 2 – Configure Cloudflare SSL Settings

In Cloudflare Dashboard → yourdomain.com → **SSL/TLS**:

1. **Overview** → Set encryption mode to **Full (strict)**
   - "Flexible" sends unencrypted traffic to your server – do not use it
   - "Full (strict)" validates the origin certificate – most secure
2. **Edge Certificates** → Enable **Always Use HTTPS** ✅
3. **Edge Certificates** → Enable **Automatic HTTPS Rewrites** ✅

---

## Step 3 – Generate Cloudflare Origin Certificate

In Cloudflare Dashboard → yourdomain.com → **SSL/TLS → Origin Server**:

1. Click **Create Certificate**
2. Key type: **RSA (2048)** (default is fine)
3. Hostnames: `yourdomain.com`, `*.yourdomain.com`
4. Expiry: **15 years** (maximum, free)
5. Click **Create**
6. Copy the two files to your server:

```bash
# On your server (inside the KBS repo directory):
mkdir -p nginx/certs
chmod 700 nginx/certs

# Paste the certificate (from Cloudflare "Origin Certificate" field):
nano nginx/certs/origin.crt

# Paste the private key (from Cloudflare "Private key" field):
nano nginx/certs/origin.key
chmod 600 nginx/certs/origin.key
```

> ⚠️ **Never commit these files to git.** They are gitignored via `*.crt` and `*.key`.

---

## Step 4 – Update `nginx/nginx.conf` with Your Domain

Replace the placeholder `yourdomain.com` with your real domain in `nginx/nginx.conf`:

```bash
sed -i 's/yourdomain.com/your-actual-domain.com/g' nginx/nginx.conf
```

Or open the file and edit manually:
- Line with `server_name` in the HTTP block
- Line with `server_name` in the HTTPS block

---

## Step 5 – Create Production `.env` on the Server

```bash
cp .env.example .env
nano .env
```

Set real production values:

```env
POSTGRES_USER=kbs
POSTGRES_PASSWORD=<strong-random-password-min-20-chars>
POSTGRES_DB=kbs
JWT_SECRET=<random-hex-string-min-32-chars>
FRONTEND_URL=https://yourdomain.com
```

Generate secrets:
```bash
# Strong password
openssl rand -base64 32

# JWT secret
openssl rand -hex 32
```

---

## Step 6 – Clone / Upload the Repository

```bash
# Clone (or git pull if already on server):
git clone https://github.com/your-org/KBS.git /opt/kbs
cd /opt/kbs
```

---

## Step 7 – Build and Start the Stack

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml build
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

Check that all containers are healthy:
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
```

Expected output – all three services `healthy` or `running`:
```
NAME                 STATUS          PORTS
kbs-postgres-1       healthy         5432/tcp
kbs-backend-1        healthy         5000/tcp
kbs-frontend-1       running         0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp
```

---

## Step 8 – Verify the Deployment

```bash
# HTTPS loads the React SPA
curl -L https://yourdomain.com

# API health check
curl https://yourdomain.com/api/health
# Expected: {"status":"ok","service":"kbs-backend","timestamp":"<ISO timestamp>"}

# HTTP redirects to HTTPS (should see 301)
curl -I http://yourdomain.com
```

Manual checks:
- [ ] `https://yourdomain.com` – home page loads in English and Arabic
- [ ] `https://yourdomain.com/admin/login` – login page loads
- [ ] Login with admin credentials works
- [ ] Admin dashboard accessible after login
- [ ] Image upload in admin works
- [ ] Language switcher (Arabic / English) works
- [ ] All CRUD operations work (projects, services, news, jobs, etc.)

SSL quality check (optional but recommended):
```
https://www.ssllabs.com/ssltest/analyze.html?d=yourdomain.com
```
Expected grade: **A** or **A+**

---

## Step 9 – Firewall Configuration

Allow only the ports nginx needs:

```bash
# UFW (Ubuntu):
ufw allow 22/tcp   # SSH
ufw allow 80/tcp   # HTTP (redirect to HTTPS)
ufw allow 443/tcp  # HTTPS
ufw enable
```

> Ports 5000 (backend) and 5432 (postgres) must **not** be open to the internet.
> Docker Compose keeps them internal-only. ✅

---

## Ongoing Maintenance

### View logs
```bash
# All services
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f

# Backend only
docker compose -f docker-compose.yml -f docker-compose.prod.yml logs -f backend
```

### Deploy updates
```bash
git pull
docker compose -f docker-compose.yml -f docker-compose.prod.yml build
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```
Database migrations run automatically on startup via `docker-entrypoint.sh`.

### Backup the database
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec postgres \
  pg_dump -U kbs kbs > backup_$(date +%Y%m%d).sql
```

### Renew Cloudflare Origin Certificate
Cloudflare Origin Certificates last up to 15 years. When you need to renew:
1. Generate a new cert in Cloudflare Dashboard → SSL/TLS → Origin Server
2. Replace `nginx/certs/origin.crt` and `nginx/certs/origin.key` on the server
3. Reload nginx: `docker compose ... exec frontend nginx -s reload`

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `502 Bad Gateway` | Backend container not healthy | Check `docker compose ... logs backend` |
| `SSL_ERROR_RX_RECORD_TOO_LONG` | Cloudflare SSL mode set to "Flexible" | Set to "Full (strict)" |
| Rate limiting not working | `TRUST_PROXY=1` missing | Verify it's in `docker-compose.prod.yml` |
| Images not loading | `VITE_ASSET_URL` not set to empty string | Check build args in compose |
| 413 Request Entity Too Large | nginx `client_max_body_size` | Already set to 10m in nginx.conf |
| Database connection refused | Postgres not healthy yet | Wait ~30s, check healthcheck |
