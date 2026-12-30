import { z } from "zod"

export const aiProviderPreferencesBodySchema = z.object({
  ai_provider: z.enum(["openai", "anthropic", "groq", "mistral", "openrouter", "ollama", "custom"]),
  /** The model and the key can come later: the service is then kept, but not ready. */
  ai_model: z.string().nullable(),
  ai_api_key: z.string().nullable(),
  // Only meaningful for Ollama and a custom service: the others ignore it.
  ai_base_url: z.string().nullable().optional(),
  /** Another setting changes, the key already saved stays. */
  keep_ai_key: z.boolean().optional(),
})
