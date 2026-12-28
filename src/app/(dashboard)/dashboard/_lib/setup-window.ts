import type { SetupStatus } from "@/api/stats.api"
import type { Step } from "@/components/steps/Stepper"

export type SetupWindowStepId = "title" | "service"

export interface SetupWindowStep extends Step {
  id: SetupWindowStepId
}

const TITLE: SetupWindowStep = { id: "title", label: "Votre métier" }
export const SERVICE: SetupWindowStep = { id: "service", label: "Service d'IA" }

/** Only what is not set yet. */
export const missingSteps = (setup: SetupStatus): SetupWindowStep[] => [
  ...(setup.has_title ? [] : [TITLE]),
  ...(setup.ai_configured ? [] : [SERVICE]),
]

/** The window opens by itself once, and only if there is something to set. */
export const isWelcomeDue = (setup: SetupStatus) => !setup.welcome_seen && missingSteps(setup).length > 0
