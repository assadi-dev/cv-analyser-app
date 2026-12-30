"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signUp } from "@/lib/auth-client"
import { logError } from "@/lib/logger"
import { isExistingAccount, registerErrorMessage, toAuthError } from "../_lib/auth-errors"
import { registerSchema, type RegisterFormValues } from "../_lib/auth.schema"

/** Where a new account lands: the welcome window opens there. */
export const WELCOME_PATH = "/dashboard"

export type RegisterRefusal = { existingAccount: true } | { existingAccount: false; message: string }

export function useRegister() {
  const router = useRouter()
  const alertRef = useRef<HTMLParagraphElement>(null)
  const [refusal, setRefusal] = useState<RegisterRefusal | null>(null)
  const [isLeaving, setIsLeaving] = useState(false)

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: "", lastName: "", professionalTitle: "", email: "", password: "", acceptTerms: false },
  })

  useEffect(() => {
    if (refusal) alertRef.current?.focus()
  }, [refusal])

  const onSubmit = form.handleSubmit(async (values) => {
    setRefusal(null)
    try {
      const { email, password, firstName, lastName, professionalTitle } = values
      const { error } = await signUp.api({ email, password, firstName, lastName, professionalTitle })
      if (error) throw error
      setIsLeaving(true)
      router.replace(WELCOME_PATH)
    } catch (error) {
      logError(error, "useRegister")
      const authError = toAuthError(error)
      setRefusal(
        isExistingAccount(authError)
          ? { existingAccount: true }
          : { existingAccount: false, message: registerErrorMessage(authError) },
      )
    }
  })

  return { form, onSubmit, refusal, alertRef, isPending: form.formState.isSubmitting || isLeaving }
}
