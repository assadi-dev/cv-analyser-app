import type { AnalyseFormStep } from "@/store/analyse.store"

export const ANALYSE_FORM_STEPS: { id: AnalyseFormStep; label: string }[] = [
  { id: "cv", label: "Votre CV" },
  { id: "offer", label: "L'offre" },
]
