/**
 * better-auth configuration — uses Drizzle ORM adapter with PostgreSQL.
 *
 * better-auth only keeps the session of the browser. The accounts, passwords
 * included, belong to the API (decision-18): see lib/api-session.
 *
 * Its tables (user, session, account, verification) live in the PostgreSQL
 * database shared with the API, which manages the business tables.
 */

import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { nextCookies } from "better-auth/next-js"
import { google } from "better-auth/social-providers"
import { db } from "@/db/client"
import * as schema from "@/db/schema"
import { GOOGLE_PROOF, admitIdentity, apiAccounts } from "./api-session/auth-plugin"

const googleApp = {
  clientId: process.env.GOOGLE_CLIENT_ID!,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET!,

  // ── Drizzle adapter — persists sessions and users in PostgreSQL ──────────
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,

  }),

  // No `emailAndPassword`: the endpoints of `apiAccounts` replace it.
  // `nextCookies` has to stay the last one.
  plugins: [apiAccounts(), nextCookies()],

  // These would change the user here without the API knowing about it.
  disabledPaths: [
    "/link-social", "/unlink-account", "/update-user", "/change-email",
    "/change-password", "/verify-password", "/request-password-reset", "/reset-password",
  ],

  // ── OAuth providers ───────────────────────────────────────────────────────
  socialProviders: {
    google: {
      ...googleApp,
      getUserInfo: async (tokens) => {
        const info = await google(googleApp).getUserInfo(tokens)
        return info && { ...info, data: { ...info.data, [GOOGLE_PROOF]: tokens.idToken } }
      },
    },
  },
  account: {
    // `admitIdentity` runs first: only the API decides whether Google may open
    // an account that already exists.
    accountLinking: { trustedProviders: ["google"], requireLocalEmailVerified: false },
  },

  user: {
    validateUserInfo: admitIdentity,
    deleteUser: { enabled: true },
  },

  // ── Session ───────────────────────────────────────────────────────────────
  session: {
    expiresIn: 60 * 60 * 24 * 7,  // 7 days
    updateAge: 60 * 60 * 24,       // Refresh if older than 1 day
  },

  trustedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ],
})
