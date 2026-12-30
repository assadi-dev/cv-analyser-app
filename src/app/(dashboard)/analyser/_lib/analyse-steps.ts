import type { AnalyseStep } from "@/types"

export const STEPS: { id: AnalyseStep; label: string; failure: string }[] = [
  { id: "parsing", label: "Lecture de vos documents", failure: "la lecture de vos documents" },
  { id: "ats", label: "Calcul du score ATS", failure: "le calcul du score ATS" },
  { id: "scoring", label: "Comparaison avec l'offre", failure: "la comparaison" },
  { id: "recommendations", label: "Rédaction des conseils", failure: "la rédaction des conseils" },
]

/** The step under way, once the server is done with `done`. */
export function stepAfter(done: AnalyseStep | null): AnalyseStep {
  const index = done ? STEPS.findIndex(({ id }) => id === done) + 1 : 0
  return (STEPS[index] ?? STEPS[STEPS.length - 1]!).id
}

export type StepState = "done" | "current" | "stopped" | "upcoming"

export function stepStates(current: AnalyseStep, isStopped: boolean): { id: AnalyseStep; label: string; state: StepState }[] {
  const position = STEPS.findIndex(({ id }) => id === current)
  return STEPS.map(({ id, label }, index) => ({
    id,
    label,
    state: index < position ? "done" : index > position ? "upcoming" : isStopped ? "stopped" : "current",
  }))
}
