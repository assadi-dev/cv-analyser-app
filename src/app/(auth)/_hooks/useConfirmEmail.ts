"use client"

import { useEffect, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { parseAsString, useQueryState } from "nuqs"
import { EMAIL_STATUS_QUERY_KEY } from "@/api/email-status.api"
import { verifyEmail } from "@/lib/auth-client"
import { logError } from "@/lib/logger"
import { confirmEmailErrorMessage, isDeadLink, toAuthError } from "../_lib/auth-errors"

/** `dead`: the link is missing, expired or already used. */
export type ConfirmStep = "ready" | "dead" | "done"

export function useConfirmEmail() {
  const alertRef = useRef<HTMLParagraphElement>(null)
  const queryClient = useQueryClient()
  const [token] = useQueryState("jeton", parseAsString)
  const [outcome, setOutcome] = useState<ConfirmStep>("ready")
  const [refusal, setRefusal] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  useEffect(() => {
    if (refusal) alertRef.current?.focus()
  }, [refusal])

  async function confirm() {
    if (!token) return
    setRefusal(null)
    setIsPending(true)
    try {
      const { error } = await verifyEmail.api({ token })
      if (error) throw error
      queryClient.removeQueries({ queryKey: [EMAIL_STATUS_QUERY_KEY] })
      setOutcome("done")
    } catch (error) {
      logError(error, "useConfirmEmail")
      const authError = toAuthError(error)
      if (isDeadLink(authError)) setOutcome("dead")
      else setRefusal(confirmEmailErrorMessage(authError))
    }
    setIsPending(false)
  }

  const step: ConfirmStep = token ? outcome : "dead"
  return { confirm, refusal, alertRef, step, isPending }
}
