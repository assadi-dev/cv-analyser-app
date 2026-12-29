/**
 * better-auth client — used in client components.
 */

import type { BetterAuthClientPlugin } from "better-auth/client"
import { createAuthClient } from "better-auth/react"
import type { apiAccounts } from "./api-session/auth-plugin"

const apiAccountsClient = {
  id: "api-accounts",
  $InferServerPlugin: {} as ReturnType<typeof apiAccounts>,
} satisfies BetterAuthClientPlugin

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  plugins: [apiAccountsClient],
})

export const {
  forgotPassword,
  resetPassword,
  signIn,
  signOut,
  signUp,
  useSession,
  verifyEmail,
} = authClient
