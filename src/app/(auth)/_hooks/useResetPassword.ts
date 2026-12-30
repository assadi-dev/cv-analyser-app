"use client"

import { useEffect, useRef, useState } from "react"
import { parseAsString, useQueryState } from "nuqs"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { resetPassword, signOut } from "@/lib/auth-client"
import { logError } from "@/lib/logger"
import { isDeadLink, resetPasswordErrorMessage, toAuthError } from "../_lib/auth-errors"
import { resetPasswordSchema, type ResetPasswordFormValues } from "../_lib/auth.schema"

/** `dead`: the link is missing, expired or already used. */
export type ResetStep = "form" | "dead" | "done"

export function useResetPassword() {
  const alertRef = useRef<HTMLParagraphElement>(null)
  const [token] = useQueryState("jeton", parseAsString)
  const [outcome, setOutcome] = useState<ResetStep>("form")
  const [refusal, setRefusal] = useState<string | null>(null)

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "" },
  })

  useEffect(() => {
    if (refusal) alertRef.current?.focus()
  }, [refusal])

  const onSubmit = form.handleSubmit(async ({ password }) => {
    if (!token) return
    setRefusal(null)
    try {
      const { error } = await resetPassword.api({ token, password })
      if (error) throw error
    } catch (error) {
      logError(error, "useResetPassword")
      const authError = toAuthError(error)
      if (isDeadLink(authError)) setOutcome("dead")
      else setRefusal(resetPasswordErrorMessage(authError))
      return
    }
    try {
      // The API has closed every session. This browser's would send /login back to the app.
      await signOut()
    } catch (error) {
      logError(error, "useResetPassword: sign-out")
    }
    setOutcome("done")
  })

  const step: ResetStep = token ? outcome : "dead"
  return { form, onSubmit, refusal, alertRef, step, isPending: form.formState.isSubmitting }
}
