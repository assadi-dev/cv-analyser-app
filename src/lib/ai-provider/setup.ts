import { getAIProvider } from "./config"
import type { SavedAiService } from "./saved"
import { APP_NAME } from "@/lib/app-name"

export interface AiSetupText {
  title: string
  description: string
  /** What comes of leaving it as it is. */
  consequence: string
  action: string
}

/** What the pages say of a service that is not ready: not chosen yet, or saved without all it needs. */
export function describeAiSetup(saved: SavedAiService | null): AiSetupText {
  if (!saved?.missing) {
    return {
      title: "Choisissez votre service d'IA",
      description: `${APP_NAME} analyse vos CV avec votre propre accès.`,
      consequence: "Sans lui, aucune analyse ne peut démarrer.",
      action: "Choisir",
    }
  }
  const name = saved.provider === "custom" ? "Votre service" : getAIProvider(saved.provider).label
  const isModel = saved.missing === "model_missing"
  return {
    title: "Complétez votre service d'IA",
    description: `${name} est enregistré, mais il manque ${isModel ? "le modèle" : "votre clé"}.`,
    consequence: `Sans ${isModel ? "lui" : "elle"}, aucune analyse ne peut démarrer.`,
    action: "Compléter",
  }
}
