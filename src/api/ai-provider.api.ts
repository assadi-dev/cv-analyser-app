import { api } from "@/lib/api"
import type { AIProvider } from "@/types"

/** What the forms hold: empty strings rather than null. */
export interface AiProviderSettings {
  ai_provider: AIProvider
  ai_model: string
  ai_api_key: string
  ai_base_url: string
}

export interface UpdateAiProviderPayload {
  ai_provider: AIProvider
  ai_model: string
  ai_api_key: string | null
  ai_base_url: string | null
}

export interface UpdateAiProviderResponse {
  ai_provider: AIProvider
  ai_model: string
  ai_base_url: string | null
}

export type AiProviderTestError =
  | "key_rejected"
  | "model_not_found"
  | "rate_limited"
  | "timeout"
  | "unreachable"
  | "endpoint_refused"
  | "failed"

export interface AiProviderTestResult {
  success: boolean
  provider: string
  model: string
  message: string
  latency_ms: number | null
  error_code?: AiProviderTestError | null
}

function toPayload(values: AiProviderSettings): UpdateAiProviderPayload {
  return {
    ai_provider: values.ai_provider,
    ai_model: values.ai_model,
    ai_api_key: values.ai_api_key.trim() || null,
    ai_base_url: values.ai_base_url.trim() || null,
  }
}

export const updateAiProvider = (values: AiProviderSettings): Promise<UpdateAiProviderResponse> =>
  api.put<UpdateAiProviderResponse>("/api/preferences/ai-provider", toPayload(values))

/** Tests the settings saved on the server, not those of the form. */
export const testAiProvider = (): Promise<AiProviderTestResult> =>
  api.post<AiProviderTestResult>("/api/preferences/ai-provider/test", {})

/** Tests these settings and saves nothing. */
export const testAiProviderDraft = (values: AiProviderSettings): Promise<AiProviderTestResult> =>
  api.post<AiProviderTestResult>("/api/preferences/ai-provider/test", toPayload(values))
