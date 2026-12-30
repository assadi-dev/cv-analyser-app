import type { DemandAnswers } from "@/store/answers.store"
import type { Analyse, Recommendation } from "@/types"
import { counted } from "@/lib/plural"
import type { Demand, DemandState } from "../_types"
import { capitalize, indexWords } from "./offer-words"

/**
 * The API writes no advice word by word. The recommendation that names the word
 * is its advice; without one, a sentence that claims nothing it does not know.
 */
function adviseOn(label: string, isCovered: boolean, recommendation: Recommendation | undefined): Demand["advice"] {
  if (recommendation) return { title: recommendation.title, text: recommendation.description }
  if (isCovered) return { title: "Rien à changer", text: `${label} est dans l'offre et dans votre CV.` }
  return {
    title: "Dites où vous l'avez pratiqué",
    text: `L'offre cite ${label}, votre CV non. Si vous l'avez pratiqué, nommez-le dans la mission où vous vous en êtes servi.`,
  }
}

/** What the offer asks for, what is left to do first. In each group, what the offer repeats most first. */
export function buildDemands(analyse: Analyse, answers: DemandAnswers): Demand[] {
  const offer = indexWords(analyse.job_description ?? "")
  const advice = analyse.recommandations.map((recommendation) => ({
    recommendation,
    words: indexWords(`${recommendation.title} ${recommendation.description}`),
  }))

  const toDemand = (id: string, state: DemandState): Demand => {
    const word = offer.get(id)
    const label = word?.label ?? capitalize(id)
    return {
      id,
      label,
      state,
      mentions: word?.count ?? 1,
      advice: adviseOn(label, state === "covered", advice.find(({ words }) => words.has(id))?.recommendation),
    }
  }
  const byMentions = (a: Demand, b: Demand) => b.mentions - a.mentions

  return [
    ...analyse.keywords_missing.map((id) => toDemand(id, answers[id] ?? "todo")).sort(byMentions),
    ...analyse.keywords_found.map((id) => toDemand(id, "covered")).sort(byMentions),
  ]
}

export const isInCv = ({ state }: Demand) => state === "covered" || state === "added"

export interface DemandsSummary {
  title: string
  subtitle: string
  covered: number
  left: number
  /** Nothing left to do, and the CV has changed: worth another analysis. */
  isReady: boolean
}

export function summarizeDemands(demands: Demand[]): DemandsSummary {
  const total = demands.length
  const covered = demands.filter(isInCv).length
  const left = demands.filter(({ state }) => state === "todo").length
  const hasAdded = demands.some(({ state }) => state === "added")

  let title = "C'est tout prêt"
  if (total === 0) title = "Votre analyse"
  else if (covered === total) title = "Tout est couvert"
  else if (left > 0) title = `${counted(covered, "demande")} sur ${total} ${covered >= 2 ? "couvertes" : "couverte"}`

  let subtitle = "Il ne reste rien à traiter pour cette offre."
  if (left > 1) subtitle = `Encore ${left} à ajouter à votre CV.`
  else if (left === 1) subtitle = "Plus qu'une à ajouter à votre CV."
  else if (hasAdded) subtitle = "Relancez l'analyse avec le CV corrigé pour mettre à jour le score."

  return { title, subtitle, covered, left, isReady: left === 0 && hasAdded }
}

/** The next one to deal with after this one, back to the first at the end. */
export function nextDemand(demands: Demand[], currentId: string): Demand | undefined {
  const start = demands.findIndex(({ id }) => id === currentId)
  return [...demands.slice(start + 1), ...demands.slice(0, start)].find(({ state }) => state === "todo")
}

/** The demand a question is about, if it names one. */
export function demandNamedIn(text: string, demands: Demand[]): Demand | undefined {
  const words = indexWords(text)
  return demands.find(({ id }) => words.has(id))
}

export const DEMAND_STATE_LABELS: Record<DemandState, string> = {
  covered: "dans votre CV",
  added: "ajoutée à votre CV",
  todo: "à ajouter",
  skipped: "laissée de côté",
}
