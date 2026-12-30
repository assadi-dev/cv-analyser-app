import type { ReactNode } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { HOME_PATH } from "@/lib/login-url"
import { ForgetAnalyses } from "./ForgetAnalyses"

/** Someone already signed in has nothing to do here. The links of the e-mails, though, work for them too. */
export async function VisitorsOnly({ children }: { children: ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session) redirect(HOME_PATH)
  return (
    <>
      <ForgetAnalyses />
      {children}
    </>
  )
}
