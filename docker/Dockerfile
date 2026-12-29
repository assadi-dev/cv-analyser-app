# The web app, as deployed with Dokploy. See "Deploying" in the README.
FROM node:24-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# These two are written into the code during the build: set them as build arguments.
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_API_URL
RUN test -n "$NEXT_PUBLIC_APP_URL" && test -n "$NEXT_PUBLIC_API_URL" \
    || { echo "Build arguments NEXT_PUBLIC_APP_URL and NEXT_PUBLIC_API_URL are required" >&2; exit 1; }
# better-auth reads a secret when the pages are collected. This one stays in this stage: nothing is signed with it.
RUN BETTER_AUTH_SECRET=placeholder-for-the-build-only-never-used-to-sign npm run build

FROM base AS run
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
# For the migrations, run before the server starts.
COPY --from=deps /app/node_modules/drizzle-orm ./node_modules/drizzle-orm
COPY --from=deps /app/node_modules/postgres ./node_modules/postgres
COPY --from=build /app/src/db/migrations ./migrations
COPY --from=build /app/scripts/migrate.mjs ./migrate.mjs
USER node
EXPOSE 3000
CMD ["sh", "-c", "node migrate.mjs && exec node server.js"]
