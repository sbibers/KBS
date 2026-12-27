# ---------------------------------------------------------------------------
# build: compiles the browser bundle (dist/client) and the server-rendering
# bundle (dist/server). VITE_* vars are baked into the bundles at build time,
# so they must be ARGs consumed before `npm run build`.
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
# ssr: Node server that renders every public page to full HTML (content,
# status codes, SEO tags) plus robots.txt and sitemap.xml. All dependencies
# are bundled into dist/server, so no node_modules are needed here.
# ---------------------------------------------------------------------------
FROM node:22-alpine AS ssr
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000

COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/server ./server

USER node
EXPOSE 4000

HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:4000/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server/server.mjs"]

# ---------------------------------------------------------------------------
# runtime: nginx serving static files, proxying /api and /uploads to the
# backend and page requests to the ssr service. Keep this stage last: it is
# the default build target.
# ---------------------------------------------------------------------------
FROM nginx:1.27-alpine AS runtime

COPY --from=build /app/dist/client /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80 443 444

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -qO- http://127.0.0.1/ || exit 1
