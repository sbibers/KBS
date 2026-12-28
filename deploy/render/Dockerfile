# Single-container KBS for free hosts: nginx + API + SSR. Build from the
# repository root: docker build -f deploy/render/Dockerfile .
FROM node:22-bookworm-slim AS backend
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*
COPY backend/package.json backend/package-lock.json ./
RUN npm ci
COPY backend/prisma ./prisma
RUN npx prisma generate
COPY backend/tsconfig.json ./
COPY backend/src ./src
RUN npm run build && npm prune --omit=dev

FROM node:22-bookworm-slim AS frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend ./
# Visits are recorded by the KBS API itself (ANALYTICS_STORAGE=database).
ENV VITE_API_URL=/api VITE_ASSET_URL= VITE_UMAMI_URL=/api/visits VITE_UMAMI_WEBSITE_ID=kbs
RUN npm run build

FROM node:22-bookworm-slim
ENV NODE_ENV=production
RUN apt-get update && apt-get install -y --no-install-recommends nginx openssl \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /srv/backend
COPY --from=backend /app/package.json ./
COPY --from=backend /app/node_modules ./node_modules
COPY --from=backend /app/dist ./dist
COPY --from=backend /app/prisma ./prisma
RUN mkdir -p uploads/images && chown -R node:node uploads
COPY --from=frontend /app/dist /srv/frontend/dist
COPY --from=frontend /app/server /srv/frontend/server
COPY deploy/render/nginx.conf /srv/nginx.conf
COPY deploy/render/start.sh /srv/start.sh
USER node
EXPOSE 10000
CMD ["bash", "/srv/start.sh"]
