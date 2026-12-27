import type { LucideIcon } from "lucide-react"
import { FileUp, KeyRound, Zap } from "lucide-react"
import type { SetupStatus } from "@/api/stats.api"

export interface SetupStep {
  icon: LucideIcon
  title: string
  description: string
  action: string
  href: "/bienvenue" | "/parametres?section=cvs" | "/analyser"
  isDone: boolean
}

/** Nothing analysed and nothing followed: there is no statistic to show yet. */
export const isFirstDay = (setup: SetupStatus) => !setup.has_analysis && !setup.has_application

export function buildSetupSteps(setup: SetupStatus): SetupStep[] {
  return [
    {
      icon: KeyRound,
      title: "Choisissez votre service d'IA",
      description: "MatchCV analyse vos CV avec votre propre accès.",
      action: "Choisir",
      href: "/bienvenue",
      isDone: setup.ai_configured,
    },
    {
      icon: FileUp,
      title: "Importez votre CV",
      description: "En PDF, 5 Mo maximum.",
      action: "Importer",
      href: "/parametres?section=cvs",
      isDone: setup.has_cv,
    },
    {
      icon: Zap,
      title: "Analysez une première offre",
      description: "Collez la description du poste pour voir ce qui manque à votre CV.",
      action: "Analyser",
      href: "/analyser",
      isDone: setup.has_analysis,
    },
  ]
}
