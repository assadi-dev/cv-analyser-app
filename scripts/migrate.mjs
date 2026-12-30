// Applies the migrations of src/db/migrations in the deployed image, where drizzle-kit is not installed.
import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import postgres from "postgres"

const url = process.env.DATABASE_URL
if (!url) throw new Error("DATABASE_URL environment variable is not set")

const client = postgres(url, { max: 1, onnotice: () => {}, ...(url.includes("sslmode=") ? {} : { ssl: "prefer" }) })
try {
  await migrate(drizzle(client), { migrationsFolder: "migrations" })
  console.log("Migrations applied")
} finally {
  await client.end()
}
