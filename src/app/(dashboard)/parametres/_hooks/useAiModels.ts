"use client"

import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { ApiRequestError } from "@/lib/api"
import { logError } from "@/lib/logger"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import type { AIProvider } from "@/types"
import { AI_MODELS_QUERY_KEY, fetchAiModels } from "../_api/ai-models.api"
import { getAIProvider } from "../_lib/ai-providers.config"

const TYPING_DEBOUNCE_MS = 600
const STALE_TIME_MS = 5 * 60 * 1000
// The key typed in the form is part of the query key: don't let it linger in memory.
const GC_TIME_MS = 60 * 1000

interface UseAiModelsParams {
  provider: AIProvider
  /** Key currently typed in the form (may be empty). */
  apiKey: string
  /** Base URL currently typed in the form (Ollama only). */
  baseUrl: string
  /** Provider saved server-side — its stored key can be used when none is typed. */
  savedProvider: AIProvider | undefined
}

export interface UseAiModelsResult {
  /** The provider's live list, or the static fallback when it could not be fetched. */
  models: string[]
  /** True when `models` really comes from the provider. */
  isLive: boolean
  isFetching: boolean
  /** Why the live list is unavailable, when the provider was asked and refused. */
  errorMessage: string | undefined
  /** False when nothing was asked yet (e.g. no key for a freshly selected provider). */
  canFetch: boolean
}

export function useAiModels({ provider, apiKey, baseUrl, savedProvider }: UseAiModelsParams): UseAiModelsResult {
  const config = getAIProvider(provider)
  const debouncedKey = useDebouncedValue(apiKey.trim(), TYPING_DEBOUNCE_MS)
  const debouncedBaseUrl = useDebouncedValue(baseUrl.trim(), TYPING_DEBOUNCE_MS)

  // A local server needs its URL; the others need a typed key or a key saved for this provider.
  const canFetch = config.local ? debouncedBaseUrl !== "" : debouncedKey !== "" || savedProvider === provider

  const { data, isFetching, error } = useQuery({
    queryKey: [AI_MODELS_QUERY_KEY, provider, debouncedBaseUrl, debouncedKey],
    queryFn: () => fetchAiModels({ provider, apiKey: debouncedKey, baseUrl: debouncedBaseUrl }),
    enabled: canFetch,
    staleTime: STALE_TIME_MS,
    gcTime: GC_TIME_MS,
    retry: false,
  })

  useEffect(() => {
    if (error) logError(error, "useAiModels")
  }, [error])

  const liveModels = data?.models ?? []
  const isLive = liveModels.length > 0

  return {
    models: isLive ? liveModels : config.models,
    isLive,
    isFetching,
    errorMessage: error instanceof ApiRequestError ? error.message : error ? "Impossible de contacter le serveur" : undefined,
    canFetch,
  }
}
