/**
 * Drizzle ORM client — singleton PostgreSQL connection.
 *
 * Uses the `postgres` driver (pure JS, no native bindings needed).
 * The same PostgreSQL database is shared with the FastAPI backend:
 *   - Drizzle manages: better-auth tables (user, session, account, verification)
 *   - SQLAlchemy manages: business tables (candidatures, analyses, cvs, contacts)
 */

import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "./schema"

/**
 * `next build` imports every route to collect its page data, which evaluates
 * this module where no database is reachable: a Docker build has no .env.
 * Nothing queries during the build and postgres-js only connects on its first
 * query, so a placeholder URL is enough there. At runtime a missing URL still
 * throws, so a misconfigured deployment fails at once instead of at a request.
 */
const BUILD_PLACEHOLDER_URL = "postgres://build:build@localhost:5432/build"
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build"

const connectionString =
  process.env.DATABASE_URL ?? (isBuildPhase ? BUILD_PLACEHOLDER_URL : undefined)

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set")
}

/**
 * TLS toward Postgres is the deployment's call, set with `?sslmode=` in
 * DATABASE_URL (a managed database asks for `require`, a local one `disable`).
 *
 * Without it, TLS is negotiated: used when the server offers it, plain
 * otherwise, like libpq and asyncpg (the API's driver). It was forced to
 * `require` in production, and postgres-js answers a server that has no TLS by
 * starting a handshake anyway: the server drops the connection and every query
 * fails with ECONNRESET. The `ssl` option wins over the URL, so it is only
 * passed when the URL says nothing.
 */
const hasSslMode = connectionString.includes("sslmode=")

/**
 * postgres-js client.
 * More than one connection: renewing a session of the API holds one until the
 * API answers, and the other visitors must not wait for it. Unused ones close,
 * which also cleans up after each reload in development.
 */
const client = postgres(connectionString, {
  max: 10,
  idle_timeout: 20,
  ...(hasSslMode ? {} : { ssl: "prefer" as const }),
})

export const db = drizzle(client, { schema })
