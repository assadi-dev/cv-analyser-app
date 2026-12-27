"use client"

import { useEffect, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { testAiProviderDraft, updateAiProvider, type AiProviderTestResult } from "@/api/ai-provider.api"
import { logError } from "@/lib/logger"
import { describeFailure, describeSuccess } from "@/lib/ai-provider/messages"
import { aiServiceSchema, serviceDefaults, type AiServiceFormValues, type AiServiceSettings } from "@/lib/ai-provider/schema"

const NOT_TESTED = "Le test n'a pas pu être lancé. Vérifiez votre connexion, puis réessayez."
const NOT_SAVED = "Le service répond, mais vos réglages n'ont pas pu être enregistrés. Réessayez."

class NotSavedError extends Error {}

/** Saves the settings only once the test has succeeded. */
async function testThenSave(settings: AiServiceSettings): Promise<AiProviderTestResult> {
  const result = await testAiProviderDraft(settings)
  if (!result.success) return result
  try {
    await updateAiProvider(settings)
  } catch (error) {
    throw new NotSavedError("AI settings not saved", { cause: error })
  }
  return result
}

export type SetupStatus =
  | { step: "idle" }
  | { step: "testing" }
  | { step: "ready"; message: string }
  | { step: "failed"; message: string }

export function useAiServiceSetup(allowLocal: boolean) {
  const statusRef = useRef<HTMLDivElement>(null)
  const continueRef = useRef<HTMLAnchorElement>(null)
  const form = useForm<AiServiceFormValues>({
    resolver: zodResolver(aiServiceSchema),
    defaultValues: serviceDefaults(allowLocal ? "ollama" : ""),
  })

  const { mutate, reset: forget, data, error, variables, isPending } = useMutation({
    mutationFn: testThenSave,
    onError: (cause) => logError(cause, "useAiServiceSetup"),
    onSuccess: (result, settings) => {
      if (result.success) return
      const { field } = describeFailure(result.error_code, settings.ai_provider, settings.ai_model)
      // After the render that enables the fields again.
      if (field) requestAnimationFrame(() => form.setFocus(field))
    },
  })

  // A result is only true for the settings it was obtained with.
  useEffect(() => {
    const { unsubscribe } = form.watch(() => forget())
    return unsubscribe
  }, [form, forget])

  const status = ((): SetupStatus => {
    if (isPending) return { step: "testing" }
    if (error) return { step: "failed", message: error instanceof NotSavedError ? NOT_SAVED : NOT_TESTED }
    if (!data || !variables) return { step: "idle" }
    return data.success
      ? { step: "ready", message: describeSuccess(data, variables.ai_provider) }
      : { step: "failed", message: describeFailure(data.error_code, variables.ai_provider, variables.ai_model).message }
  })()

  // The button pressed is gone or disabled: the focus must land somewhere.
  useEffect(() => {
    if (status.step === "testing") statusRef.current?.focus()
    if (status.step === "ready") continueRef.current?.focus()
  }, [status.step])

  return { form, onSubmit: form.handleSubmit((values) => mutate(aiServiceSchema.parse(values))), status, statusRef, continueRef }
}
