"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { testAiProvider, updateAiProvider } from "@/api/ai-provider.api"
import type { ServiceStatus } from "@/components/ai-provider/ServiceStatusLine"
import { describeFailure, describeSavedFailure, describeSuccess } from "@/lib/ai-provider/messages"
import { canKeepKey, toSavedService } from "@/lib/ai-provider/saved"
import { aiServiceSchemaWith, serviceDefaults, type AiServiceFormValues, type AiServiceSettings } from "@/lib/ai-provider/schema"
import { ApiRequestError } from "@/lib/api"
import { focusVisible } from "@/lib/focus"
import { logError } from "@/lib/logger"
import type { User } from "@/types"
import { ME_QUERY_KEY } from "../_api/profil.api"

const NOT_SAVED = "Vos réglages n'ont pas été enregistrés. Réessayez dans un instant."
const NOT_TESTED = "Le test n'a pas pu être lancé. Réessayez dans un instant."

class NotSavedError extends Error {}

const isSame = (a: AiServiceFormValues, b: AiServiceFormValues) =>
  a.ai_provider === b.ai_provider &&
  a.ai_model.trim() === b.ai_model.trim() &&
  a.ai_base_url.trim() === b.ai_base_url.trim() &&
  a.ai_api_key.trim() === b.ai_api_key.trim()

/** What was changed, or null to test the service in use as it is. */
type Request = { settings: AiServiceSettings; keepKey: boolean } | null

/** Called above the sections: what is typed stays when another one is shown. */
export function useAiSettings(profil: User, allowLocal: boolean) {
  const queryClient = useQueryClient()
  const statusRef = useRef<HTMLDivElement>(null)
  const submitRef = useRef<HTMLButtonElement>(null)

  const saved = toSavedService(profil)
  const initial = saved?.values ?? serviceDefaults(allowLocal ? "ollama" : "")
  const [isReplacingKey, setIsReplacingKey] = useState(false)

  const form = useForm<AiServiceFormValues>({
    resolver: zodResolver(aiServiceSchemaWith((settings) => !isReplacingKey && canKeepKey(saved, settings))),
    defaultValues: initial,
  })
  const values = useWatch({ control: form.control }) as AiServiceFormValues
  // Another service was chosen: coming back to this one finds its key again.
  if (isReplacingKey && values.ai_provider !== saved?.provider) setIsReplacingKey(false)

  const isKeyKept = !isReplacingKey && canKeepKey(saved, values)
  const isDirty = isReplacingKey || !isSame(values, initial)

  async function save({ settings, keepKey }: NonNullable<Request>) {
    try {
      const { ai_provider, ai_model, ai_base_url, has_ai_key } = await updateAiProvider(settings, { keepKey })
      const user: User = { ...profil, ai_provider, ai_model, ai_base_url, has_ai_key, ai_configured: true }
      queryClient.setQueryData<User>([ME_QUERY_KEY], (old) => old && { ...old, ai_provider, ai_model, ai_base_url, has_ai_key, ai_configured: true })
      form.reset(toSavedService(user)?.values)
      setIsReplacingKey(false)
    } catch (cause) {
      throw new NotSavedError("AI settings not saved", { cause })
    }
  }

  const { mutate, data, error, variables, isPending } = useMutation({
    mutationFn: async (request: Request) => {
      if (request) await save(request)
      return testAiProvider()
    },
    onError: (cause) => logError(cause, "useAiSettings"),
    onSettled: (result, cause) => {
      const isRefused = cause instanceof NotSavedError && isEndpointRefused(cause)
      const field = isRefused
        ? "ai_base_url"
        : result && !result.success
          ? describeFailure(result.error_code, result.provider, result.model).field
          : null
      // The fields and the button come back with the next render.
      requestAnimationFrame(() => {
        // The user went on to something else.
        if (![statusRef.current, submitRef.current, document.body].includes(document.activeElement as HTMLElement)) return
        if (field === "ai_api_key" && document.querySelector("[data-replace-key]")) focusVisible("[data-replace-key]")
        else if (field) form.setFocus(field)
        else submitRef.current?.focus()
      })
    },
  })

  const status = ((): ServiceStatus => {
    if (isPending) return { step: "testing" }
    if (error instanceof NotSavedError) {
      // Only true for the settings that were sent.
      if (!variables || !isSame(variables.settings, values)) return { step: "idle" }
      return { step: "failed", message: isEndpointRefused(error) ? describeFailure("endpoint_refused", "custom", "").message : NOT_SAVED }
    }
    // The rest is about the saved settings, hence hidden while others are typed.
    if (isDirty || !saved) return { step: "idle" }
    const isJustSaved = variables != null
    if (error) return { step: "failed", message: isJustSaved ? `Enregistré. ${NOT_TESTED}` : NOT_TESTED }
    if (!data) return { step: "idle" }
    return data.success
      ? { step: "ready", message: `${isJustSaved ? "Enregistré. " : ""}${describeSuccess(data, saved.provider)}` }
      : { step: "failed", message: describeSavedFailure(data, saved.provider, saved.hasKey, isJustSaved) }
  })()

  // The button pressed is disabled: the focus must land somewhere.
  useEffect(() => {
    if (status.step === "testing") statusRef.current?.focus()
  }, [status.step])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (isPending) return
    if (saved && !isDirty) return mutate(null)
    void form.handleSubmit((entered) => {
      const settings = aiServiceSchemaWith(() => isKeyKept).parse(entered)
      mutate({ settings, keepKey: isKeyKept && settings.ai_api_key === "" })
    })(event)
  }

  return {
    form,
    saved,
    isDirty,
    isKeyKept,
    status,
    statusRef,
    submitRef,
    submit,
    cancel: () => {
      form.reset(initial)
      setIsReplacingKey(false)
      submitRef.current?.focus()
    },
    replaceKey: () => {
      setIsReplacingKey(true)
      requestAnimationFrame(() => form.setFocus("ai_api_key"))
    },
  }
}

const isEndpointRefused = ({ cause }: NotSavedError) => cause instanceof ApiRequestError && cause.code === "ENDPOINT_REFUSED"

export type AiSettingsState = ReturnType<typeof useAiSettings>
