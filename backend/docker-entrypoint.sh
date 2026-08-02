#!/bin/sh
set -e

echo "[entrypoint] Waiting for PostgreSQL..."
node prisma/wait-for-database.js

echo "[entrypoint] Running database migrations..."
npx prisma migrate deploy

echo "[entrypoint] Synchronizing official KBS seed data..."
npx prisma db seed

echo "[entrypoint] Starting application..."
exec "$@"
