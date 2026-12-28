"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { testAiProvider, updateAiProvider } from "@/api/ai-provider.api"
import { ME_QUERY_KEY } from "@/api/me.api"
import { SETUP_QUERY_KEY, type SetupStatus } from "@/api/stats.api"
import type { ServiceStatus } from "@/components/ai-provider/ServiceStatusLine"
import { describeFailure, describeMissing, describeSavedFailure, describeSuccess } from "@/lib/ai-provider/messages"
import { canKeepKey, toSavedService, type MissingSetting } from "@/lib/ai-provider/saved"
import { aiServiceSchema, serviceDefaults, type AiServiceFormValues, type AiServiceSettings } from "@/lib/ai-provider/schema"
import { ApiRequestError } from "@/lib/api"
import { focusVisible } from "@/lib/focus"
import { logError } from "@/lib/logger"
import type { User } from "@/types"

const NOT_SAVED = "Vos réglages n'ont pas été enregistrés. Réessayez dans un instant."
const NOT_TESTED = "Le test n'a pas pu être lancé. Réessayez dans un instant."

class NotSavedError extends Error {}

const MISSING_FIELD: Record<MissingSetting, "ai_model" | "ai_api_key"> = { model_missing: "ai_model", key_missing: "ai_api_key" }

const isSame = (a: AiServiceFormValues, b: AiServiceFormValues) =>
  a.ai_provider === b.ai_provider &&
  a.ai_model.trim() === b.ai_model.trim() &&
  a.ai_base_url.trim() === b.ai_base_url.trim() &&
  a.ai_api_key.trim() === b.ai_api_key.trim()

/** What was changed, or null to test the service in use as it is. */
type Request = { settings: AiServiceSettings; keepKey: boolean } | null

/**
 * The form of the AI service: saves, then tests a service that has all it needs.
 * Called above the sections or the steps: what is typed stays when another one is shown.
 */
export function useAiSettings(profil: User) {
  const queryClient = useQueryClient()
  const statusRef = useRef<HTMLDivElement>(null)
  const submitRef = useRef<HTMLButtonElement>(null)

  const saved = toSavedService(profil)
  const initial = saved?.values ?? serviceDefaults("")
  const [isReplacingKey, setIsReplacingKey] = useState(false)

  const form = useForm<AiServiceFormValues>({
    resolver: zodResolver(aiServiceSchema),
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
      const service = { ai_provider, ai_model, ai_base_url, has_ai_key }
      const entered = toSavedService({ ...profil, ...service })
      const isReady = entered !== null && !entered.missing
      queryClient.setQueryData<User>([ME_QUERY_KEY], (old) => old && { ...old, ...service, ai_configured: isReady })
      queryClient.setQueryData<SetupStatus>([SETUP_QUERY_KEY], (old) => old && { ...old, ai_configured: isReady })
      void queryClient.invalidateQueries({ queryKey: [SETUP_QUERY_KEY] })
      form.reset(entered?.values)
      setIsReplacingKey(false)
      return isReady
    } catch (cause) {
      throw new NotSavedError("AI settings not saved", { cause })
    }
  }

  const { mutate, data, error, variables, isPending } = useMutation({
    mutationFn: async (request: Request) => {
      // Nothing to test yet: the status says what is missing.
      if (request && !(await save(request))) return null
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

  /** The last thing sent was saved, whatever the test then said. */
  const isJustSaved = variables != null && !isPending && !(error instanceof NotSavedError)

  const status = ((): ServiceStatus => {
    if (isPending) return { step: "testing" }
    if (error instanceof NotSavedError) {
      // Only true for the settings that were sent.
      if (!variables || !isSame(variables.settings, values)) return { step: "idle" }
      return { step: "failed", message: isEndpointRefused(error) ? describeFailure("endpoint_refused", "custom", "").message : NOT_SAVED }
    }
    // The rest is about the saved settings, hence hidden while others are typed.
    if (isDirty || !saved) return { step: "idle" }
    if (saved.missing) return { step: "incomplete", message: describeMissing(saved.missing, saved.provider, isJustSaved) }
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
    if (saved && !isDirty) return saved.missing ? form.setFocus(MISSING_FIELD[saved.missing]) : mutate(null)
    void form.handleSubmit((entered) => {
      const settings = aiServiceSchema.parse(entered)
      mutate({ settings, keepKey: isKeyKept && settings.ai_api_key === "" })
    })(event)
  }

  return {
    form,
    saved,
    isDirty,
    isKeyKept,
    isJustSaved,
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
