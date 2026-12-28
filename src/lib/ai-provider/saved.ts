import type { AIProvider, User } from "@/types"
import { getAIProvider } from "./config"
import type { AiServiceFormValues } from "./schema"

/** Without it, the service cannot be used. */
export type MissingSetting = "model_missing" | "key_missing"

/** The service chosen, as the form shows it. */
export interface SavedAiService {
  provider: AIProvider
  /** Its key stays on the server: here, the field is empty. */
  values: AiServiceFormValues
  hasKey: boolean
  missing: MissingSetting | null
}

/** Null until a service is chosen. */
export function toSavedService(user: User): SavedAiService | null {
  if (!user.ai_provider) return null
  const { hasAddress, isKeyOptional, defaultBaseUrl = "" } = getAIProvider(user.ai_provider)
  return {
    provider: user.ai_provider,
    values: {
      ai_provider: user.ai_provider,
      ai_model: user.ai_model ?? "",
      ai_api_key: "",
      ai_base_url: hasAddress ? (user.ai_base_url ?? defaultBaseUrl) : "",
    },
    hasKey: user.has_ai_key,
    missing: !user.ai_model ? "model_missing" : !isKeyOptional && !user.has_ai_key ? "key_missing" : null,
  }
}

const bareAddress = (address: string) => address.trim().replace(/\/+$/, "")

/** A saved key only goes with the service, and the address, it was given for. The API refuses it elsewhere. */
export function canKeepKey(saved: SavedAiService | null, { ai_provider, ai_base_url }: Pick<AiServiceFormValues, "ai_provider" | "ai_base_url">): boolean {
  if (!saved?.hasKey || ai_provider !== saved.provider) return false
  return !getAIProvider(saved.provider).hasAddress || bareAddress(ai_base_url) === bareAddress(saved.values.ai_base_url)
}
