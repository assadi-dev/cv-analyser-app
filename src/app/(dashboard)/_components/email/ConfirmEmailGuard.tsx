"use client"

import type { ReactNode } from "react"
import { useEmailStatus } from "../../_hooks/useEmailStatus"
import { ConfirmEmailBanner } from "./ConfirmEmailBanner"
import { PausedAccount } from "./PausedAccount"

/** The API enforces the limit (decision-21). This says it, instead of pages full of errors. */
export function ConfirmEmailGuard({ email, children }: { email: string; children: ReactNode }) {
  const daysLeft = useEmailStatus()?.daysLeft ?? null
  if (daysLeft === 0) return <PausedAccount email={email} />
  return (
    <>
      {daysLeft !== null && <ConfirmEmailBanner email={email} daysLeft={daysLeft} />}
      {children}
    </>
  )
}
