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

const fields = z
  .object({
    ai_provider: z.enum(AI_PROVIDERS.map(({ id }) => id) as [AIProvider, ...AIProvider[]], {
      errorMap: () => ({ message: "Choisissez un service." }),
    }),
    ai_model: z.string().trim().min(1, "Choisissez un modèle, ou tapez son nom.").max(100, "100 caractères au maximum."),
    ai_api_key: z.string().trim(),
    ai_base_url: z.string().trim(),
  })

export type AiServiceSettings = z.output<typeof fields>

/** `isKeyKept`: the key already saved goes with these settings, none has to be typed. */
export const aiServiceSchemaWith = (isKeyKept: (settings: AiServiceSettings) => boolean) =>
  fields.superRefine((values, context) => {
    const provider = getAIProvider(values.ai_provider)
    if (!provider.isKeyOptional && values.ai_api_key === "" && !isKeyKept(values)) {
      context.addIssue({ code: "custom", path: ["ai_api_key"], message: "Collez votre clé API." })
    }
    if (provider.hasAddress && !isValidAddress(provider.id, values.ai_base_url)) {
      context.addIssue({ code: "custom", path: ["ai_base_url"], message: ADDRESS_ERROR[provider.local ? "ollama" : "custom"] })
    }
  })

/** The settings of a service entered in full. */
export const aiServiceSchema = aiServiceSchemaWith(() => false)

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
