import { z } from "zod"

export const aiProviderPreferencesBodySchema = z.object({
  ai_provider: z.enum(["openai", "anthropic", "groq", "mistral", "openrouter", "ollama", "custom"]),
  ai_model: z.string().min(1, "AI model cannot be empty"),
  ai_api_key: z.string().nullable(),
  // Only meaningful for Ollama and a custom service: the others ignore it.
  ai_base_url: z.string().nullable().optional(),
  /** Another setting changes, the key already saved stays. */
  keep_ai_key: z.boolean().optional(),
})
