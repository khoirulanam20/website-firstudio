# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG NEXT_PUBLIC_SITE_URL STRAPI_PUBLIC_URL SITE_NOINDEX
# Hanya diisi kalau Strapi beralamat lain saat build, misalnya di komputer sendiri.
ARG STRAPI_BUILD_URL
# Isi web dibaca dari Strapi saat build. BUILD_ID membuat Docker tidak memakai hasil build yang lama.
ARG BUILD_ID
ENV NEXT_TELEMETRY_DISABLED=1
RUN --mount=type=secret,id=strapi_read_token,env=STRAPI_READ_TOKEN \
    REQUIRE_CMS=1 STRAPI_URL="${STRAPI_BUILD_URL:-$STRAPI_PUBLIC_URL}" npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
