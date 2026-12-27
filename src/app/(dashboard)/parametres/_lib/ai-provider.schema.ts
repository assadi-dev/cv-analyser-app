import { z } from "zod"
import { ADDRESS_ERROR, isValidAddress } from "@/lib/ai-provider/address"
import { getAIProvider } from "@/lib/ai-provider/config"

export const aiProviderSchema = z
  .object({
    ai_provider: z.enum(["openai", "anthropic", "groq", "mistral", "openrouter", "ollama", "custom"]),
    ai_model: z.string().min(1, "Le modèle est requis"),
    // Never prefilled from the server (only an encrypted blob comes back) — required
    // again on every save unless the key is optional, mirroring the backend rule.
    ai_api_key: z.string().optional().default(""),
    ai_base_url: z.string().optional().default(""),
  })
  .refine((data) => getAIProvider(data.ai_provider).isKeyOptional || data.ai_api_key.trim().length > 0, {
    message: "La clé API est requise pour ce provider",
    path: ["ai_api_key"],
  })
  .refine((data) => data.ai_provider !== "custom" || isValidAddress("custom", data.ai_base_url), {
    message: ADDRESS_ERROR.custom,
    path: ["ai_base_url"],
  })

export type AiProviderFormValues = z.infer<typeof aiProviderSchema>

export function getAiProviderDefaults(overrides?: {
  ai_provider?: AiProviderFormValues["ai_provider"]
  ai_model?: string
  ai_base_url?: string | null
}): AiProviderFormValues {
  const provider = getAIProvider(overrides?.ai_provider ?? "openai")
  return {
    ai_provider: provider.id,
    ai_model: overrides?.ai_model || provider.models[0] || "",
    ai_api_key: "",
    ai_base_url: (provider.hasAddress ? overrides?.ai_base_url || provider.defaultBaseUrl : "") ?? "",
  }
}
