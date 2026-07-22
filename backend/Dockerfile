# syntax=docker/dockerfile:1
ARG NODE_VERSION=22-bookworm-slim

# ---------------------------------------------------------------------------
# build: installs all deps, generates the Prisma client, compiles TypeScript
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS build
WORKDIR /app

# bookworm-slim doesn't ship openssl, so Prisma can't detect the libssl
# version and silently guesses (visibly warns about it) which engine binary
# to use. Installing it explicitly makes the detection -- and therefore the
# engine binary Prisma picks -- correct instead of assumed.
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Strip devDependencies in place. This does NOT recompile bcrypt's native
# addon or touch the already-generated Prisma engines/client, so the runtime
# stage below can safely reuse this node_modules as-is as long as it uses the
# identical base image tag (native binaries are ABI-tied to it).
RUN npm prune --omit=dev

# ---------------------------------------------------------------------------
# runtime: same base image tag as `build` -- required for native binary
# compatibility (Prisma engines, sharp/libvips, bcrypt).
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS runtime
ENV NODE_ENV=production
WORKDIR /app

# Same reasoning as the build stage: the Prisma query engine loaded at
# runtime needs a detectable libssl to pick the right binary.
RUN apt-get update && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY docker-entrypoint.sh ./docker-entrypoint.sh

# Uploads live on a mounted volume; create it (with correct ownership) before
# switching to the non-root user, since multer's fs.mkdirSync at module-load
# time would otherwise crash the container with EACCES the moment a fresh
# volume (owned by root by default) is mounted over this path.
RUN chmod +x docker-entrypoint.sh \
    && mkdir -p /app/uploads/images \
    && chown -R node:node /app

USER node

EXPOSE 5000

HEALTHCHECK --interval=10s --timeout=5s --start-period=15s --retries=5 \
    CMD node -e "require('http').get('http://localhost:5000/',r=>{process.exit(r.statusCode===200?0:1)}).on('error',()=>process.exit(1))"

ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["node", "dist/server.js"]
