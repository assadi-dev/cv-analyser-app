import { z } from "zod"
import type { AIProvider } from "@/types"
import { ADDRESS_ERROR, isValidAddress } from "./address"
import { AI_PROVIDERS, getAIProvider } from "./config"

export interface AiServiceFormValues {
  /** Empty until a service is chosen. */
  ai_provider: AIProvider | ""
  ai_model: string
  ai_api_key: string
  ai_base_url: string
}

/** The model and the key can come later: `toSavedService` tells what is missing. */
export const aiServiceSchema = z
  .object({
    ai_provider: z.enum(AI_PROVIDERS.map(({ id }) => id) as [AIProvider, ...AIProvider[]], {
      errorMap: () => ({ message: "Choisissez un service." }),
    }),
    ai_model: z.string().trim().max(100, "100 caractères au maximum."),
    ai_api_key: z.string().trim(),
    ai_base_url: z.string().trim(),
  })
  .superRefine(({ ai_provider, ai_base_url }, context) => {
    const { id, hasAddress, local } = getAIProvider(ai_provider)
    if (hasAddress && !isValidAddress(id, ai_base_url)) {
      context.addIssue({ code: "custom", path: ["ai_base_url"], message: ADDRESS_ERROR[local ? "ollama" : "custom"] })
    }
  })

export type AiServiceSettings = z.output<typeof aiServiceSchema>

/** What the fields become when a service is chosen. The key never follows. */
export function serviceDefaults(id: AIProvider | ""): AiServiceFormValues {
  if (id === "") return { ai_provider: "", ai_model: "", ai_api_key: "", ai_base_url: "" }
  const provider = getAIProvider(id)
  return {
    ai_provider: id,
    ai_model: provider.models[0] ?? "",
    ai_api_key: "",
    ai_base_url: provider.defaultBaseUrl ?? "",
  }
}
