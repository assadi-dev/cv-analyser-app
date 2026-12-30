import type { LucideIcon } from "lucide-react"
import { FileUp, KeyRound, Zap } from "lucide-react"
import type { SetupStatus } from "@/api/stats.api"
import type { SavedAiService } from "@/lib/ai-provider/saved"
import { describeAiSetup } from "@/lib/ai-provider/setup"
import { MAX_CV_SIZE_MB } from "@/lib/cv-file"

export interface SetupStep {
  id: "service" | "cv" | "analysis"
  icon: LucideIcon
  title: string
  description: string
  action: string
  /** Null: it opens the setup window. */
  href: "/parametres?section=cvs" | "/analyser" | null
  isDone: boolean
}

/** Nothing analysed and nothing followed: there is no statistic to show yet. */
export const isFirstDay = (setup: SetupStatus) => !setup.has_analysis && !setup.has_application

export function buildSetupSteps(setup: SetupStatus, savedService: SavedAiService | null): SetupStep[] {
  const { title, description, action } = describeAiSetup(savedService)
  return [
    {
      id: "service",
      icon: KeyRound,
      title,
      description,
      action,
      href: null,
      isDone: setup.ai_configured,
    },
    {
      id: "cv",
      icon: FileUp,
      title: "Importez votre CV",
      description: `En PDF, ${MAX_CV_SIZE_MB} Mo maximum.`,
      action: "Importer",
      href: "/parametres?section=cvs",
      isDone: setup.has_cv,
    },
    {
      id: "analysis",
      icon: Zap,
      title: "Analysez une première offre",
      description: "Collez la description du poste pour voir ce qui manque à votre CV.",
      action: "Analyser",
      href: "/analyser",
      isDone: setup.has_analysis,
    },
  ]
}
