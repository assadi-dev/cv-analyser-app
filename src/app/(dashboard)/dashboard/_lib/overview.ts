import type { ApplicationStats, ScoreStats } from "@/api/stats.api"
import { counted, plural } from "@/lib/plural"

/** Under this many points, two means are the same. */
const STABLE_WITHIN = 3

const NUMBERS = ["", "une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"]
const inWords = (count: number) => NUMBERS[count] || String(count)
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

export interface Overview {
  title: string
  text: string
}

/** The sentence at the top of the page. `scores` is null when they did not load. */
export function describeOverview(stats: ApplicationStats, scores: ScoreStats | null): Overview {
  if (scores?.trend) {
    const { first, recent } = scores.trend
    const change = recent - first
    return {
      title:
        change >= STABLE_WITHIN ? "Vos scores progressent" : change <= -STABLE_WITHIN ? "Vos scores baissent" : "Vos scores sont stables",
      text: `Vos trois dernières analyses font ${recent} de moyenne, contre ${first} pour les trois premières.`,
    }
  }
  if (stats.sent > 0) {
    return {
      title: `${counted(stats.sent, "candidature")} ${plural(stats.sent, "envoyée")}`,
      text:
        stats.interviews > 0
          ? `${capitalize(inWords(stats.interviews))} ${plural(stats.interviews, "a", "ont")} mené à un entretien.`
          : "Pas encore d'entretien.",
    }
  }
  if (stats.total > 0) {
    return { title: `${counted(stats.total, "offre")} en préparation`, text: "Aucune candidature envoyée pour le moment." }
  }
  const analysed = scores?.count ?? 0
  return {
    title: analysed > 0 ? `${counted(analysed, "offre")} ${plural(analysed, "analysée")}` : "Votre recherche d'emploi",
    text: "Ajoutez une offre à vos candidatures pour suivre votre rythme.",
  }
}

/** "Une candidature sur cinq", as long as it can be put that way. */
export function describeInterviewRate(sent: number, interviews: number): string {
  if (interviews === 0) return "Pas encore"
  const every = sent / interviews
  if (every < 2) return `${percent(interviews, sent)} des candidatures`
  return `Une candidature sur ${inWords(Math.round(every))}`
}

export function describeSentThisWeek(count: number): string {
  return count > 0 ? `Dont ${count} cette semaine` : "Aucune cette semaine"
}

/** "21 %", with the space that never breaks. A dash when there is nothing to divide by. */
export function percent(part: number, whole: number): string {
  return whole > 0 ? `${Math.round((part / whole) * 100)}\u00a0%` : "–"
}
