/**
 * Layout of the signed-in pages.
 * Redirects unauthenticated users to /login.
 */

import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { getSessionCookie } from "better-auth/cookies"
import { auth } from "@/lib/auth"
import { loginUrl } from "@/lib/login-url"
import { AppShell } from "@/components/layout/AppShell"
import { ConfirmEmailGuard } from "./_components/email/ConfirmEmailGuard"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })

  if (!session) {
    // A cookie without a session: it has just ended. No cookie: never signed in, or long ago.
    redirect(loginUrl(getSessionCookie(requestHeaders) ? "expiree" : "requise"))
  }

  const { name, email, image } = session.user

  return (
    <AppShell user={{ name, email, image }}>
      <ConfirmEmailGuard email={email}>{children}</ConfirmEmailGuard>
    </AppShell>
  )
}
