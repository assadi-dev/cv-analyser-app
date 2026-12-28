"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signUp } from "@/lib/auth-client"
import { logError } from "@/lib/logger"
import { sendEncryptedCredentials } from "@/lib/security"
import { syncProfile } from "../helper"
import { isExistingAccount, registerErrorMessage, toAuthError } from "../_lib/auth-errors"
import { registerSchema, type RegisterFormValues } from "../_lib/auth.schema"

/** Where a new account lands: the welcome window opens there. */
export const WELCOME_PATH = "/dashboard"

export type RegisterRefusal = { existingAccount: true } | { existingAccount: false; message: string }

/**
 * Gives the API the first and last names as typed. Best effort: without it, the
 * API creates the profile at the next request, from the full name.
 */
async function sendNamesToApi({ email, firstName, lastName }: RegisterFormValues): Promise<void> {
  try {
    const encrypted = await sendEncryptedCredentials({
      email,
      first_name: firstName,
      last_name: lastName,
      auth_provider: "email",
    })
    if (encrypted) await syncProfile(encrypted)
  } catch (error) {
    logError(error, "useRegister/sendNamesToApi")
  }
}

export function useRegister() {
  const router = useRouter()
  const alertRef = useRef<HTMLParagraphElement>(null)
  const [refusal, setRefusal] = useState<RegisterRefusal | null>(null)
  const [isLeaving, setIsLeaving] = useState(false)

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: "", lastName: "", email: "", password: "", acceptTerms: false },
  })

  useEffect(() => {
    if (refusal) alertRef.current?.focus()
  }, [refusal])

  const onSubmit = form.handleSubmit(async (values) => {
    setRefusal(null)
    try {
      // The account first: nothing reaches the API for an address that is refused.
      const { error } = await signUp.email({
        email: values.email,
        password: values.password,
        name: `${values.firstName} ${values.lastName}`,
      })
      if (error) throw error
      setIsLeaving(true)
      await sendNamesToApi(values)
      router.replace(WELCOME_PATH)
    } catch (error) {
      logError(error, "useRegister")
      const authError = toAuthError(error)
      setIsLeaving(false)
      setRefusal(
        isExistingAccount(authError)
          ? { existingAccount: true }
          : { existingAccount: false, message: registerErrorMessage(authError) },
      )
    }
  })

  return { form, onSubmit, refusal, alertRef, isPending: form.formState.isSubmitting || isLeaving }
}
