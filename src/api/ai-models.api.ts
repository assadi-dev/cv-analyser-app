import { api } from "@/lib/api"
import type { AIProvider } from "@/types"

export const AI_MODELS_QUERY_KEY = "ai-models"

export interface AiModelsResponse {
  provider: AIProvider
  models: string[]
}

export interface FetchAiModelsParams {
  provider: AIProvider
  /** Key typed in the form but not saved yet. Empty = let the server use the saved one. */
  apiKey: string
  /** Address of the Ollama server or custom service. Ignored by the others. */
  baseUrl: string
}

export const fetchAiModels = ({ provider, apiKey, baseUrl }: FetchAiModelsParams): Promise<AiModelsResponse> => {
  const query = baseUrl ? `?base_url=${encodeURIComponent(baseUrl)}` : ""
  // The key travels in a header, not the URL, so it stays out of access logs.
  const options = apiKey ? { headers: { "X-Provider-Api-Key": apiKey } } : undefined
  return api.get<AiModelsResponse>(`/api/models/${provider}${query}`, options)
}
