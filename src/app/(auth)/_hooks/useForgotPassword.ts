"use client"

import { useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { forgotPassword } from "@/lib/auth-client"
import { logError } from "@/lib/logger"
import { forgotPasswordErrorMessage, toAuthError } from "../_lib/auth-errors"
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "../_lib/auth.schema"

export function useForgotPassword() {
  const alertRef = useRef<HTMLParagraphElement>(null)
  const [refusal, setRefusal] = useState<string | null>(null)
  /** The address the request was accepted for. Says nothing about the account. */
  const [sentTo, setSentTo] = useState<string | null>(null)

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  })

  useEffect(() => {
    if (refusal) alertRef.current?.focus()
  }, [refusal])

  const onSubmit = form.handleSubmit(async ({ email }) => {
    setRefusal(null)
    try {
      const { error } = await forgotPassword.api({ email })
      if (error) throw error
      setSentTo(email)
    } catch (error) {
      logError(error, "useForgotPassword")
      setRefusal(forgotPasswordErrorMessage(toAuthError(error)))
    }
  })

  return { form, onSubmit, refusal, alertRef, sentTo, startAgain: () => setSentTo(null) }
}
