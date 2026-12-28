#!/usr/bin/env bash
# Prepares the database, then runs the API, the SSR server and nginx. If any of
# them stops, the container exits so the host restarts it.
set -euo pipefail

PUBLIC_URL="${SITE_URL:-${RENDER_EXTERNAL_URL:-}}"
: "${PUBLIC_URL:?Set SITE_URL}"
: "${DATABASE_URL:?Set DATABASE_URL}"
: "${JWT_SECRET:?Set JWT_SECRET}"
PUBLIC_PORT="${PORT:-10000}"
export ANALYTICS_STORAGE="${ANALYTICS_STORAGE:-database}"

cd /srv/backend
node prisma/wait-for-database.js
node_modules/.bin/prisma migrate deploy
node_modules/.bin/prisma db seed

PORT=5000 FRONTEND_URL="${FRONTEND_URL:-$PUBLIC_URL}" TRUST_PROXY=1 \
    node --max-old-space-size=192 dist/server.js &

# The SSR server does not need any secret.
env -u DATABASE_URL -u JWT_SECRET -u SMTP_PASS \
    PORT=4000 SITE_URL="$PUBLIC_URL" SSR_API_URL=http://127.0.0.1:5000/api \
    node --max-old-space-size=128 /srv/frontend/server/server.mjs &

for url in http://127.0.0.1:5000/api/health http://127.0.0.1:4000/healthz; do
    for attempt in $(seq 1 60); do
        node -e "fetch('$url').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))" && break
        [ "$attempt" -lt 60 ] || { echo "[start] $url did not start"; exit 1; }
        sleep 1
    done
done

sed "s/__PORT__/${PUBLIC_PORT}/" /srv/nginx.conf > /tmp/nginx.conf
nginx -e stderr -c /tmp/nginx.conf -g 'daemon off;' &
echo "[start] KBS is ready on :${PUBLIC_PORT}"

stop() { trap - TERM INT; kill $(jobs -p) 2>/dev/null || true; wait || true; exit 0; }
trap stop TERM INT
status=0
wait -n || status=$?
echo "[start] a process stopped (status ${status}); shutting down"
kill $(jobs -p) 2>/dev/null || true
exit 1
