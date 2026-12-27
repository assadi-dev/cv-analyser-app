import { counted } from "@/lib/plural"
import type { Demand } from "../_types"
import type { DemandsSummary } from "./demands"

/** When there is no demand to talk about. */
const GENERAL = ["Comment améliorer mon score ATS ?", "Quels sont mes points faibles pour ce poste ?", "Prépare-moi aux questions d'entretien"]

/** Questions sent in one click. The label is the message. */
export function suggestionsFor(demand: Demand | undefined): string[] {
  if (!demand) return GENERAL
  const { label, state } = demand
  const first =
    state === "todo"
      ? [`Écrire une ligne pour ${label}`, `Je ne connais pas ${label}`]
      : state === "skipped"
        ? [`Je ne connais pas ${label}`]
        : [`Comment renforcer ${label} ?`]
  return [...first, `${label} en entretien`]
}

/** The assistant's first words. */
export function welcome({ covered, left }: DemandsSummary, total: number): string {
  if (total === 0) return "Posez votre question sur votre CV ou sur l'offre."
  const count = `${counted(covered, "demande")} sur ${total} ${covered >= 2 ? "sont couvertes" : "est couverte"} par votre CV.`
  return `${count} ${left > 0 ? "Choisissez une demande, ou posez votre question." : "Tout est traité. On prépare votre entretien ?"}`
}
