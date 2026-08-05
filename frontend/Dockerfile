# ---------------------------------------------------------------------------
# build: compiles the Vite/React app to static assets. VITE_* vars are baked
# into the JS bundle at build time, so they must be ARGs consumed before
# `npm run build`, not env vars passed at `docker run` time (too late).
# ---------------------------------------------------------------------------
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL=/api
ARG VITE_ASSET_URL=
ARG VITE_UMAMI_URL=/umami
ARG VITE_UMAMI_WEBSITE_ID=
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_ASSET_URL=$VITE_ASSET_URL
ENV VITE_UMAMI_URL=$VITE_UMAMI_URL
ENV VITE_UMAMI_WEBSITE_ID=$VITE_UMAMI_WEBSITE_ID

RUN npm run build

# ---------------------------------------------------------------------------
# runtime: nginx serving the static build + reverse-proxying /api and
# /uploads to the backend container. No Node/native binaries in this stage.
# ---------------------------------------------------------------------------
FROM nginx:1.27-alpine AS runtime

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80 443 444

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -qO- http://127.0.0.1/ || exit 1
