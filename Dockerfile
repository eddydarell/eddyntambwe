# syntax=docker/dockerfile:1

# --- Build stage ---
FROM oven/bun:1 AS build
WORKDIR /app

COPY package.json bun.lock .npmrc ./
RUN bun install --frozen-lockfile

COPY tsconfig.json index.html ./
COPY scripts/fetch-substack.mjs ./scripts/
COPY src ./src
COPY public ./public

RUN bun run build

# --- Serve stage ---
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv

EXPOSE 80 443

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:80/ || exit 1
