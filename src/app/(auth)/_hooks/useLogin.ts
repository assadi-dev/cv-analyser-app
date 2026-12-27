"use client"

import { useEffect, useRef, useState } from "react"
import type { Route } from "next"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signIn } from "@/lib/auth-client"
import { logError } from "@/lib/logger"
import { useRememberMeStore } from "@/store/rememberMe.store"
import { loginErrorMessage, toAuthError } from "../_lib/auth-errors"
import { loginSchema, type LoginFormValues } from "../_lib/auth.schema"

export function useLogin(destination: Route) {
  const router = useRouter()
  const alertRef = useRef<HTMLParagraphElement>(null)
  const [refusal, setRefusal] = useState<string | null>(null)
  const [isLeaving, setIsLeaving] = useState(false)

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  })

  // Read after the first render: the server does not know this browser's choice.
  useEffect(() => {
    form.setValue("rememberMe", useRememberMeStore.getState().rememberMe)
  }, [form])

  useEffect(() => {
    if (refusal) alertRef.current?.focus()
  }, [refusal])

  const onSubmit = form.handleSubmit(async (values) => {
    setRefusal(null)
    try {
      const { error } = await signIn.email(values)
      if (error) throw error
      useRememberMeStore.getState().setRememberMe(values.rememberMe)
      setIsLeaving(true)
      router.replace(destination)
    } catch (error) {
      logError(error, "useLogin")
      form.resetField("password")
      setRefusal(loginErrorMessage(toAuthError(error)))
    }
  })

  return { form, onSubmit, refusal, alertRef, isPending: form.formState.isSubmitting || isLeaving }
}
